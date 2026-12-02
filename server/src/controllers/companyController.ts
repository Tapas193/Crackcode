import { Request, Response } from 'express';
import { PrismaClient, ProgressStatus } from '@prisma/client';
import { CacheService } from '../services/CacheService.js';

const prisma = new PrismaClient();

export class CompanyController {
  /**
   * List all companies with pagination, search, category filter, and user completion %
   */
  static async getCompanies(req: Request, res: Response): Promise<void> {
    try {
      const search = (req.query.search as string)?.trim() || '';
      const category = (req.query.category as string)?.trim() || '';
      const sortBy = (req.query.sortBy as string) || 'totalQuestions';
      const order = (req.query.order as string) === 'asc' ? 'asc' : 'desc';
      const page = Math.max(1, parseInt(req.query.page as string, 10) || 1);
      const limit = Math.min(100, Math.max(1, parseInt(req.query.limit as string, 10) || 24));
      const skip = (page - 1) * limit;

      const where: any = {};
      if (search) {
        where.OR = [
          { name: { contains: search, mode: 'insensitive' } },
          { slug: { contains: search.toLowerCase(), mode: 'insensitive' } }
        ];
      }

      if (category && category !== 'All') {
        where.category = category;
      }

      const [companies, total] = await Promise.all([
        prisma.company.findMany({
          where,
          orderBy: {
            [sortBy]: order
          },
          skip,
          take: limit,
          select: {
            id: true,
            name: true,
            slug: true,
            category: true,
            totalQuestions: true,
            easyCount: true,
            mediumCount: true,
            hardCount: true
          }
        }),
        prisma.company.count({ where })
      ]);

      // If user is authenticated, calculate completion % for these companies
      let userSolvedMap: Record<string, number> = {};
      if (req.user) {
        const companyIds = companies.map((c) => c.id);
        const solvedRecords = await prisma.companyQuestion.findMany({
          where: {
            companyId: { in: companyIds },
            timePeriod: 'all',
            question: {
              userProgress: {
                some: {
                  userId: req.user.id,
                  status: ProgressStatus.SOLVED
                }
              }
            }
          },
          select: {
            companyId: true
          }
        });

        for (const rec of solvedRecords) {
          userSolvedMap[rec.companyId] = (userSolvedMap[rec.companyId] || 0) + 1;
        }
      }

      const enhancedCompanies = companies.map((c) => {
        const solvedCount = userSolvedMap[c.id] || 0;
        const completionRate = c.totalQuestions > 0 ? Math.round((solvedCount / c.totalQuestions) * 100) : 0;
        return {
          ...c,
          solvedCount,
          completionRate
        };
      });

      // Quick category totals for filters
      const cacheKey = 'company_categories_summary';
      let categoryCounts = CacheService.get<Record<string, number>>(cacheKey);
      if (!categoryCounts) {
        const counts = await prisma.company.groupBy({
          by: ['category'],
          _count: { id: true }
        });
        categoryCounts = counts.reduce((acc, curr) => {
          acc[curr.category] = curr._count.id;
          return acc;
        }, {} as Record<string, number>);
        CacheService.set(cacheKey, categoryCounts, 600);
      }

      res.json({
        data: enhancedCompanies,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit)
        },
        categoryCounts
      });
    } catch (err: any) {
      console.error('Error fetching companies:', err);
      res.status(500).json({ error: 'Failed to retrieve companies.' });
    }
  }

  /**
   * Get single company details with period breakdown
   */
  static async getCompanyBySlug(req: Request, res: Response): Promise<void> {
    try {
      const { slug } = req.params;

      const company = await prisma.company.findUnique({
        where: { slug }
      });

      if (!company) {
        res.status(404).json({ error: `Company '${slug}' not found.` });
        return;
      }

      // Aggregate period counts
      const periodAggregates = await prisma.companyQuestion.groupBy({
        by: ['timePeriod'],
        where: { companyId: company.id },
        _count: { id: true }
      });

      const periodCounts: Record<string, number> = {
        'thirty-days': 0,
        'three-months': 0,
        'six-months': 0,
        'more-than-six-months': 0,
        all: company.totalQuestions
      };

      for (const p of periodAggregates) {
        periodCounts[p.timePeriod] = p._count.id;
      }

      // Check user completion stats for this company
      let solvedCount = 0;
      let attemptedCount = 0;
      if (req.user) {
        const userProgress = await prisma.companyQuestion.findMany({
          where: {
            companyId: company.id,
            timePeriod: 'all',
            question: {
              userProgress: {
                some: {
                  userId: req.user.id
                }
              }
            }
          },
          include: {
            question: {
              include: {
                userProgress: {
                  where: { userId: req.user.id }
                }
              }
            }
          }
        });

        for (const item of userProgress) {
          const status = item.question.userProgress[0]?.status;
          if (status === ProgressStatus.SOLVED) solvedCount++;
          else if (status === ProgressStatus.ATTEMPTED) attemptedCount++;
        }
      }

      res.json({
        company: {
          ...company,
          periodCounts,
          userStats: {
            solvedCount,
            attemptedCount,
            completionRate:
              company.totalQuestions > 0 ? Math.round((solvedCount / company.totalQuestions) * 100) : 0
          }
        }
      });
    } catch (err: any) {
      console.error('Error fetching company details:', err);
      res.status(500).json({ error: 'Failed to retrieve company details.' });
    }
  }

  /**
   * Get questions for a company with filters, period selection, and user status
   */
  static async getCompanyQuestions(req: Request, res: Response): Promise<void> {
    try {
      const { slug } = req.params;
      const period = (req.query.period as string) || 'all';
      const difficulty = req.query.difficulty as string;
      const minFreq = parseFloat(req.query.minFreq as string);
      const maxFreq = parseFloat(req.query.maxFreq as string);
      const search = (req.query.search as string)?.trim() || '';
      const statusFilter = req.query.status as string; // 'SOLVED', 'ATTEMPTED', 'UNSOLVED'
      const sortBy = (req.query.sortBy as string) || 'frequency';
      const order = (req.query.order as string) === 'asc' ? 'asc' : 'desc';
      const page = Math.max(1, parseInt(req.query.page as string, 10) || 1);
      const limit = Math.min(100, Math.max(1, parseInt(req.query.limit as string, 10) || 30));
      const skip = (page - 1) * limit;

      const company = await prisma.company.findUnique({ where: { slug } });
      if (!company) {
        res.status(404).json({ error: `Company '${slug}' not found.` });
        return;
      }

      const where: any = {
        companyId: company.id,
        timePeriod: period
      };

      if (!isNaN(minFreq)) {
        where.frequency = { ...where.frequency, gte: minFreq };
      }
      if (!isNaN(maxFreq)) {
        where.frequency = { ...where.frequency, lte: maxFreq };
      }

      const questionWhere: any = {};
      if (difficulty && difficulty !== 'All') {
        questionWhere.difficulty = { equals: difficulty, mode: 'insensitive' };
      }
      if (search) {
        questionWhere.OR = [
          { title: { contains: search, mode: 'insensitive' } },
          { externalId: { contains: search } }
        ];
      }

      if (Object.keys(questionWhere).length > 0) {
        where.question = questionWhere;
      }

      // If user status filter is requested
      if (statusFilter && req.user && statusFilter !== 'ALL') {
        where.question = {
          ...where.question,
          userProgress: {
            some: {
              userId: req.user.id,
              status: statusFilter as ProgressStatus
            }
          }
        };
      }

      // Determine sorting
      let orderBy: any = {};
      if (sortBy === 'frequency') {
        orderBy = { frequency: order };
      } else if (sortBy === 'difficulty') {
        orderBy = { question: { difficulty: order } };
      } else if (sortBy === 'acceptance') {
        orderBy = { question: { acceptanceRate: order } };
      } else if (sortBy === 'id') {
        orderBy = { question: { externalId: order } };
      } else {
        orderBy = { frequency: 'desc' };
      }

      const [relations, total] = await Promise.all([
        prisma.companyQuestion.findMany({
          where,
          orderBy,
          skip,
          take: limit,
          include: {
            question: {
              include: {
                userProgress: req.user
                  ? {
                      where: { userId: req.user.id }
                    }
                  : false,
                codeforcesMappings: {
                  where: { verificationStatus: 'VERIFIED' }
                }
              }
            }
          }
        }),
        prisma.companyQuestion.count({ where })
      ]);

      const data = relations.map((rel) => {
        const q = rel.question;
        const progress = req.user && q.userProgress && q.userProgress.length > 0 ? q.userProgress[0] : null;
        return {
          id: q.id,
          externalId: q.externalId,
          title: q.title,
          slug: q.slug,
          url: q.url,
          difficulty: q.difficulty,
          acceptanceRate: q.acceptanceRate,
          frequency: rel.frequency,
          timePeriod: rel.timePeriod,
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
      console.error('Error fetching company questions:', err);
      res.status(500).json({ error: 'Failed to retrieve company questions.' });
    }
  }
}

