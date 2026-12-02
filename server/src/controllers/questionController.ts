import { Request, Response } from 'express';
import { PrismaClient, ProgressStatus } from '@prisma/client';

const prisma = new PrismaClient();

export class QuestionController {
  /**
   * Get paginated canonical questions
   */
  static async getQuestions(req: Request, res: Response): Promise<void> {
    try {
      const search = (req.query.search as string)?.trim() || '';
      const difficulty = req.query.difficulty as string;
      const statusFilter = req.query.status as string;
      const sortBy = (req.query.sortBy as string) || 'externalId';
      const order = (req.query.order as string) === 'desc' ? 'desc' : 'asc';
      const page = Math.max(1, parseInt(req.query.page as string, 10) || 1);
      const limit = Math.min(100, Math.max(1, parseInt(req.query.limit as string, 10) || 30));
      const skip = (page - 1) * limit;

      const where: any = {};
      if (search) {
        where.OR = [
          { title: { contains: search, mode: 'insensitive' } },
          { externalId: { contains: search } }
        ];
      }

      if (difficulty && difficulty !== 'All') {
        where.difficulty = { equals: difficulty, mode: 'insensitive' };
      }

      if (statusFilter && req.user && statusFilter !== 'ALL') {
        where.userProgress = {
          some: {
            userId: req.user.id,
            status: statusFilter as ProgressStatus
          }
        };
      }

      let orderBy: any = {};
      if (sortBy === 'difficulty') {
        orderBy = { difficulty: order };
      } else if (sortBy === 'acceptance') {
        orderBy = { acceptanceRate: order };
      } else if (sortBy === 'title') {
        orderBy = { title: order };
      } else {
        orderBy = { externalId: order };
      }

      const [questions, total] = await Promise.all([
        prisma.question.findMany({
          where,
          orderBy,
          skip,
          take: limit,
          include: {
            userProgress: req.user
              ? {
                  where: { userId: req.user.id }
                }
              : false,
            codeforcesMappings: {
              where: { verificationStatus: 'VERIFIED' }
            },
            _count: {
              select: {
                companyQuestions: true
              }
            }
          }
        }),
        prisma.question.count({ where })
      ]);

      const data = questions.map((q) => {
        const progress = req.user && q.userProgress && q.userProgress.length > 0 ? q.userProgress[0] : null;
        return {
          id: q.id,
          externalId: q.externalId,
          title: q.title,
          slug: q.slug,
          url: q.url,
          difficulty: q.difficulty,
          acceptanceRate: q.acceptanceRate,
          companyCount: q._count.companyQuestions,
          status: progress ? progress.status : ProgressStatus.UNSOLVED,
          isBookmarked: progress ? progress.isBookmarked : false,
          needsRevision: progress ? progress.needsRevision : false,
          notes: progress ? progress.notes : null,
          solvedAt: progress ? progress.solvedAt : null,
          codeforcesMappings: q.codeforcesMappings.map((cf) => ({
            id: cf.id,
            url: cf.codeforcesUrl,
            name: cf.cfProblemName,
            status: cf.verificationStatus
          }))
        };
      });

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
      console.error('Error fetching questions:', err);
      res.status(500).json({ error: 'Failed to retrieve questions.' });
    }
  }

  /**
   * Get single question with all company appearances
   */
  static async getQuestionById(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;

      const question = await prisma.question.findFirst({
        where: {
          OR: [{ id }, { externalId: id }]
        },
        include: {
          companyQuestions: {
            include: {
              company: {
                select: { id: true, name: true, slug: true, category: true }
              }
            },
            orderBy: [{ frequency: 'desc' }]
          },
          codeforcesMappings: true,
          userProgress: req.user
            ? {
                where: { userId: req.user.id }
              }
            : false
        }
      });

      if (!question) {
        res.status(404).json({ error: `Question '${id}' not found.` });
        return;
      }

      const progress = req.user && question.userProgress && question.userProgress.length > 0 ? question.userProgress[0] : null;

      res.json({
        question: {
          id: question.id,
          externalId: question.externalId,
          title: question.title,
          slug: question.slug,
          url: question.url,
          difficulty: question.difficulty,
          acceptanceRate: question.acceptanceRate,
          status: progress ? progress.status : ProgressStatus.UNSOLVED,
          isBookmarked: progress ? progress.isBookmarked : false,
          needsRevision: progress ? progress.needsRevision : false,
          notes: progress ? progress.notes : null,
          solvedAt: progress ? progress.solvedAt : null,
          companyAppearances: question.companyQuestions.map((cq) => ({
            company: cq.company,
            timePeriod: cq.timePeriod,
            frequency: cq.frequency
          })),
          codeforcesMappings: question.codeforcesMappings.map((cf) => ({
            id: cf.id,
            url: cf.codeforcesUrl,
            name: cf.cfProblemName,
            status: cf.verificationStatus,
            source: cf.source
          }))
        }
      });
    } catch (err: any) {
      console.error('Error fetching question by id:', err);
      res.status(500).json({ error: 'Failed to retrieve question details.' });
    }
  }

  /**
   * Fast typeahead search for problems
   */
  static async searchQuestions(req: Request, res: Response): Promise<void> {
    try {
      const query = (req.query.q as string)?.trim() || '';
      if (!query || query.length < 2) {
        res.json({ data: [] });
        return;
      }

      const questions = await prisma.question.findMany({
        where: {
          OR: [
            { title: { contains: query, mode: 'insensitive' } },
            { externalId: { contains: query } }
          ]
        },
        take: 10,
        select: {
          id: true,
          externalId: true,
          title: true,
          difficulty: true,
          acceptanceRate: true
        }
      });

      res.json({ data: questions });
    } catch (err: any) {
      console.error('Error searching questions:', err);
      res.status(500).json({ error: 'Failed to search questions.' });
    }
  }
}

