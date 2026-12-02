import { Request, Response } from 'express';
import { PrismaClient, ProgressStatus } from '@prisma/client';
import { z } from 'zod';

const prisma = new PrismaClient();

const bookmarkSchema = z.object({
  questionId: z.string().min(1, 'Question ID is required'),
  isBookmarked: z.boolean().default(true)
});

export class BookmarkController {
  /**
   * Get user's saved/bookmarked questions
   */
  static async getBookmarks(req: Request, res: Response): Promise<void> {
    if (!req.user) {
      res.status(401).json({ error: 'Authentication required.' });
      return;
    }

    try {
      const page = Math.max(1, parseInt(req.query.page as string, 10) || 1);
      const limit = Math.min(100, Math.max(1, parseInt(req.query.limit as string, 10) || 30));
      const skip = (page - 1) * limit;

      const where = {
        userId: req.user.id,
        isBookmarked: true
      };

      const [bookmarks, total] = await Promise.all([
        prisma.userQuestionProgress.findMany({
          where,
          orderBy: { updatedAt: 'desc' },
          skip,
          take: limit,
          include: {
            question: {
              include: {
                companyQuestions: {
                  where: { timePeriod: 'all' },
                  take: 3,
                  include: {
                    company: {
                      select: { name: true, slug: true }
                    }
                  }
                },
                codeforcesMappings: {
                  where: { verificationStatus: 'VERIFIED' }
                }
              }
            }
          }
        }),
        prisma.userQuestionProgress.count({ where })
      ]);

      const data = bookmarks.map((b) => ({
        progressId: b.id,
        questionId: b.question.id,
        externalId: b.question.externalId,
        title: b.question.title,
        difficulty: b.question.difficulty,
        acceptanceRate: b.question.acceptanceRate,
        url: b.question.url,
        status: b.status,
        notes: b.notes,
        needsRevision: b.needsRevision,
        savedAt: b.updatedAt,
        companies: b.question.companyQuestions.map((cq) => cq.company.name),
        codeforcesMappings: b.question.codeforcesMappings.map((cf) => ({
          url: cf.codeforcesUrl,
          name: cf.cfProblemName
        }))
      }));

      res.json({
        data,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit)
        }
      });
    } catch (err: any) {
      console.error('Error fetching bookmarks:', err);
      res.status(500).json({ error: 'Failed to retrieve bookmarked questions.' });
    }
  }

  /**
   * Toggle or set bookmark
   */
  static async toggleBookmark(req: Request, res: Response): Promise<void> {
    if (!req.user) {
      res.status(401).json({ error: 'Authentication required.' });
      return;
    }

    try {
      const parsed = bookmarkSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: parsed.error.errors[0].message });
        return;
      }

      const { questionId, isBookmarked } = parsed.data;
      const userId = req.user.id;

      const progress = await prisma.userQuestionProgress.upsert({
        where: {
          userId_questionId: {
            userId,
            questionId
          }
        },
        update: {
          isBookmarked
        },
        create: {
          userId,
          questionId,
          status: ProgressStatus.UNSOLVED,
          isBookmarked
        }
      });

      res.json({ progress });
    } catch (err: any) {
      console.error('Error toggling bookmark:', err);
      res.status(500).json({ error: 'Failed to update bookmark.' });
    }
  }

  /**
   * Delete bookmark
   */
  static async removeBookmark(req: Request, res: Response): Promise<void> {
    if (!req.user) {
      res.status(401).json({ error: 'Authentication required.' });
      return;
    }

    try {
      const { questionId } = req.params;
      const userId = req.user.id;

      await prisma.userQuestionProgress.updateMany({
        where: { userId, questionId },
        data: { isBookmarked: false }
      });

      res.json({ message: 'Bookmark removed successfully.' });
    } catch (err: any) {
      console.error('Error removing bookmark:', err);
      res.status(500).json({ error: 'Failed to remove bookmark.' });
    }
  }
}

