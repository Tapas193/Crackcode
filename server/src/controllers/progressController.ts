import { Request, Response } from 'express';
import { PrismaClient, ProgressStatus } from '@prisma/client';
import { z } from 'zod';

const prisma = new PrismaClient();

const updateProgressSchema = z.object({
  questionId: z.string().min(1, 'Question ID is required'),
  status: z.enum(['SOLVED', 'ATTEMPTED', 'UNSOLVED'])
});

const patchProgressSchema = z.object({
  notes: z.string().optional(),
  needsRevision: z.boolean().optional(),
  isBookmarked: z.boolean().optional()
});

export class ProgressController {
  /**
   * Get user's overall progress metrics and analytics
   */
  static async getProgress(req: Request, res: Response): Promise<void> {
    if (!req.user) {
      res.status(401).json({ error: 'Authentication required.' });
      return;
    }

    try {
      const userId = req.user.id;

      // Fetch all progress records for this user
      const progressRecords = await prisma.userQuestionProgress.findMany({
        where: { userId },
        include: {
          question: {
            select: {
              id: true,
              externalId: true,
              title: true,
              difficulty: true
            }
          }
        }
      });

      let solvedEasy = 0;
      let solvedMedium = 0;
      let solvedHard = 0;
      let attemptedCount = 0;
      let revisionCount = 0;
      let bookmarkedCount = 0;

      const solvedDates: string[] = [];

      for (const rec of progressRecords) {
        if (rec.status === ProgressStatus.SOLVED) {
          const diff = rec.question.difficulty.toLowerCase();
          if (diff === 'easy') solvedEasy++;
          else if (diff === 'hard') solvedHard++;
          else solvedMedium++;

          if (rec.solvedAt) {
            solvedDates.push(rec.solvedAt.toISOString().split('T')[0]);
          }
        } else if (rec.status === ProgressStatus.ATTEMPTED) {
          attemptedCount++;
        }

        if (rec.needsRevision) revisionCount++;
        if (rec.isBookmarked) bookmarkedCount++;
      }

      const totalSolved = solvedEasy + solvedMedium + solvedHard;
      const totalQuestions = await prisma.question.count();
      const totalCompanies = await prisma.company.count();

      // Compute 7-day activity chart data
      const last7Days: { date: string; day: string; count: number }[] = [];
      const daysOfWeek = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
      for (let i = 6; i >= 0; i--) {
        const d = new Date();
        d.setDate(d.getDate() - i);
        const dateStr = d.toISOString().split('T')[0];
        const dayName = daysOfWeek[d.getDay()];
        const count = solvedDates.filter((date) => date === dateStr).length;
        last7Days.push({ date: dateStr, day: dayName, count });
      }

      // Compute streak
      const uniqueSortedDates = Array.from(new Set(solvedDates)).sort().reverse();
      let streak = 0;
      const today = new Date().toISOString().split('T')[0];
      const yesterdayDate = new Date();
      yesterdayDate.setDate(yesterdayDate.getDate() - 1);
      const yesterday = yesterdayDate.toISOString().split('T')[0];

      if (uniqueSortedDates.includes(today) || uniqueSortedDates.includes(yesterday)) {
        let checkDate = new Date(uniqueSortedDates[0]);
        for (const dStr of uniqueSortedDates) {
          const expected = checkDate.toISOString().split('T')[0];
          if (dStr === expected) {
            streak++;
            checkDate.setDate(checkDate.getDate() - 1);
          } else {
            break;
          }
        }
      }

      // Fetch top 10 companies with user's completion rate
      const popularCompanies = await prisma.company.findMany({
        orderBy: { totalQuestions: 'desc' },
        take: 10,
        select: {
          id: true,
          name: true,
          slug: true,
          category: true,
          totalQuestions: true
        }
      });

      const companyIds = popularCompanies.map((c) => c.id);
      const userSolvedCompanyQuestions = await prisma.companyQuestion.findMany({
        where: {
          companyId: { in: companyIds },
          timePeriod: 'all',
          question: {
            userProgress: {
              some: {
                userId,
                status: ProgressStatus.SOLVED
              }
            }
          }
        },
        select: { companyId: true }
      });

      const companySolvedCounts: Record<string, number> = {};
      for (const item of userSolvedCompanyQuestions) {
        companySolvedCounts[item.companyId] = (companySolvedCounts[item.companyId] || 0) + 1;
      }

      const companyProgress = popularCompanies.map((c) => {
        const solved = companySolvedCounts[c.id] || 0;
        return {
          id: c.id,
          name: c.name,
          slug: c.slug,
          category: c.category,
          total: c.totalQuestions,
          solved,
          percentage: c.totalQuestions > 0 ? Math.round((solved / c.totalQuestions) * 100) : 0
        };
      });

      // Recently practiced problems
      const recentPracticed = await prisma.userQuestionProgress.findMany({
        where: { userId },
        orderBy: { updatedAt: 'desc' },
        take: 5,
        include: {
          question: {
            select: {
              id: true,
              externalId: true,
              title: true,
              difficulty: true,
              url: true
            }
          }
        }
      });

      res.json({
        summary: {
          totalQuestions,
          totalCompanies,
          totalSolved,
          solvedEasy,
          solvedMedium,
          solvedHard,
          attemptedCount,
          revisionCount,
          bookmarkedCount,
          streak,
          overallCompletionRate:
            totalQuestions > 0 ? ((totalSolved / totalQuestions) * 100).toFixed(1) : '0.0'
        },
        activity: last7Days,
        companyProgress,
        recentPracticed: recentPracticed.map((r) => ({
          questionId: r.question.id,
          externalId: r.question.externalId,
          title: r.question.title,
          difficulty: r.question.difficulty,
          url: r.question.url,
          status: r.status,
          updatedAt: r.updatedAt
        }))
      });
    } catch (err: any) {
      console.error('Error fetching progress:', err);
      res.status(500).json({ error: 'Failed to retrieve progress data.' });
    }
  }

  /**
   * Set problem status (SOLVED, ATTEMPTED, UNSOLVED)
   */
  static async updateStatus(req: Request, res: Response): Promise<void> {
    if (!req.user) {
      res.status(401).json({ error: 'Authentication required.' });
      return;
    }

    try {
      const parsed = updateProgressSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: parsed.error.errors[0].message });
        return;
      }

      const { questionId, status } = parsed.data;
      const userId = req.user.id;

      // Verify question exists
      const question = await prisma.question.findUnique({ where: { id: questionId } });
      if (!question) {
        res.status(404).json({ error: 'Question not found.' });
        return;
      }

      const now = new Date();
      const isSolved = status === 'SOLVED';

      const progress = await prisma.userQuestionProgress.upsert({
        where: {
          userId_questionId: {
            userId,
            questionId
          }
        },
        update: {
          status: status as ProgressStatus,
          solvedAt: isSolved ? now : undefined,
          lastAttemptedAt: now
        },
        create: {
          userId,
          questionId,
          status: status as ProgressStatus,
          solvedAt: isSolved ? now : null,
          lastAttemptedAt: now
        }
      });

      res.json({ progress });
    } catch (err: any) {
      console.error('Error updating question status:', err);
      res.status(500).json({ error: 'Failed to update problem status.' });
    }
  }

  /**
   * Patch notes, revision, or bookmark status
   */
  static async patchProgress(req: Request, res: Response): Promise<void> {
    if (!req.user) {
      res.status(401).json({ error: 'Authentication required.' });
      return;
    }

    try {
      const { questionId } = req.params;
      const parsed = patchProgressSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: parsed.error.errors[0].message });
        return;
      }

      const userId = req.user.id;
      const { notes, needsRevision, isBookmarked } = parsed.data;

      const progress = await prisma.userQuestionProgress.upsert({
        where: {
          userId_questionId: {
            userId,
            questionId
          }
        },
        update: {
          notes: notes !== undefined ? notes : undefined,
          needsRevision: needsRevision !== undefined ? needsRevision : undefined,
          isBookmarked: isBookmarked !== undefined ? isBookmarked : undefined
        },
        create: {
          userId,
          questionId,
          status: ProgressStatus.UNSOLVED,
          notes: notes || null,
          needsRevision: needsRevision || false,
          isBookmarked: isBookmarked || false
        }
      });

      res.json({ progress });
    } catch (err: any) {
      console.error('Error patching progress:', err);
      res.status(500).json({ error: 'Failed to update notes/flags.' });
    }
  }
}

