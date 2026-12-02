import { Request, Response } from 'express';
import { PrismaClient, TaskStatus, ProgressStatus } from '@prisma/client';
import { z } from 'zod';
import { PlannerService } from '../services/PlannerService.js';

const prisma = new PrismaClient();

const createPlanSchema = z.object({
  companySlug: z.string().min(1, 'Target company slug is required'),
  duration: z.enum(['THIRTY_DAYS', 'THREE_MONTHS', 'SIX_MONTHS']),
  dailyHours: z.number().min(1).max(8).default(2),
  questionsPerDay: z.number().min(1).max(5).default(2),
  skillLevel: z.enum(['Beginner', 'Intermediate', 'Advanced']).default('Intermediate')
});

const updateTaskSchema = z.object({
  status: z.enum(['PENDING', 'COMPLETED', 'SKIPPED'])
});

export class PlannerController {
  /**
   * Create a new preparation plan
   */
  static async createPlan(req: Request, res: Response): Promise<void> {
    if (!req.user) {
      res.status(401).json({ error: 'Authentication required.' });
      return;
    }

    try {
      const parsed = createPlanSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: parsed.error.errors[0].message });
        return;
      }

      const plan = await PlannerService.createPlan({
        userId: req.user.id,
        ...parsed.data
      });

      res.status(201).json({ plan });
    } catch (err: any) {
      console.error('Error creating preparation plan:', err);
      res.status(500).json({ error: err.message || 'Failed to generate preparation plan.' });
    }
  }

  /**
   * Get user's active and past preparation plans
   */
  static async getPlans(req: Request, res: Response): Promise<void> {
    if (!req.user) {
      res.status(401).json({ error: 'Authentication required.' });
      return;
    }

    try {
      const plans = await prisma.preparationPlan.findMany({
        where: { userId: req.user.id },
        orderBy: { createdAt: 'desc' },
        include: {
          company: {
            select: { id: true, name: true, slug: true, totalQuestions: true }
          },
          _count: {
            select: { tasks: true }
          }
        }
      });

      // Calculate completed task count for each plan
      const planIds = plans.map((p) => p.id);
      const completedCounts = await prisma.planTask.groupBy({
        by: ['planId'],
        where: {
          planId: { in: planIds },
          status: TaskStatus.COMPLETED
        },
        _count: { id: true }
      });

      const completedMap: Record<string, number> = {};
      for (const c of completedCounts) {
        completedMap[c.planId] = c._count.id;
      }

      const enhancedPlans = plans.map((p) => {
        const completed = completedMap[p.id] || 0;
        const total = p._count.tasks;
        return {
          id: p.id,
          company: p.company,
          duration: p.duration,
          dailyHours: p.dailyHours,
          questionsPerDay: p.questionsPerDay,
          skillLevel: p.skillLevel,
          startDate: p.startDate,
          endDate: p.endDate,
          status: p.status,
          createdAt: p.createdAt,
          totalTasks: total,
          completedTasks: completed,
          completionRate: total > 0 ? Math.round((completed / total) * 100) : 0
        };
      });

      res.json({ plans: enhancedPlans });
    } catch (err: any) {
      console.error('Error fetching plans:', err);
      res.status(500).json({ error: 'Failed to retrieve preparation plans.' });
    }
  }

  /**
   * Get full details of a specific plan with day-by-day task checklist
   */
  static async getPlanById(req: Request, res: Response): Promise<void> {
    if (!req.user) {
      res.status(401).json({ error: 'Authentication required.' });
      return;
    }

    try {
      const { id } = req.params;

      const plan = await prisma.preparationPlan.findFirst({
        where: { id, userId: req.user.id },
        include: {
          company: true,
          tasks: {
            orderBy: [{ dayNumber: 'asc' }, { createdAt: 'asc' }],
            include: {
              question: {
                include: {
                  codeforcesMappings: {
                    where: { verificationStatus: 'VERIFIED' }
                  },
                  userProgress: {
                    where: { userId: req.user.id }
                  }
                }
              }
            }
          }
        }
      });

      if (!plan) {
        res.status(404).json({ error: 'Preparation plan not found.' });
        return;
      }

      const totalTasks = plan.tasks.length;
      const completedTasks = plan.tasks.filter((t) => t.status === TaskStatus.COMPLETED).length;

      // Group tasks by dayNumber
      const daysMap: Record<
        number,
        {
          dayNumber: number;
          scheduledDate: Date;
          tasks: any[];
        }
      > = {};

      for (const t of plan.tasks) {
        if (!daysMap[t.dayNumber]) {
          daysMap[t.dayNumber] = {
            dayNumber: t.dayNumber,
            scheduledDate: t.scheduledDate,
            tasks: []
          };
        }

        const q = t.question;
        const progress = q && q.userProgress && q.userProgress.length > 0 ? q.userProgress[0] : null;

        daysMap[t.dayNumber].tasks.push({
          id: t.id,
          taskType: t.taskType,
          status: t.status,
          title: t.title,
          description: t.description,
          rescheduledCount: t.rescheduledCount,
          question: q
            ? {
                id: q.id,
                externalId: q.externalId,
                title: q.title,
                slug: q.slug,
                url: q.url,
                difficulty: q.difficulty,
                acceptanceRate: q.acceptanceRate,
                isSolved: progress ? progress.status === ProgressStatus.SOLVED : false,
                codeforcesMappings: q.codeforcesMappings.map((cf) => ({
                  url: cf.codeforcesUrl,
                  name: cf.cfProblemName
                }))
              }
            : null
        });
      }

      res.json({
        plan: {
          id: plan.id,
          company: plan.company,
          duration: plan.duration,
          dailyHours: plan.dailyHours,
          questionsPerDay: plan.questionsPerDay,
          skillLevel: plan.skillLevel,
          startDate: plan.startDate,
          endDate: plan.endDate,
          status: plan.status,
          createdAt: plan.createdAt,
          totalTasks,
          completedTasks,
          completionRate: totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0,
          days: Object.values(daysMap)
        }
      });
    } catch (err: any) {
      console.error('Error fetching plan by id:', err);
      res.status(500).json({ error: 'Failed to retrieve plan details.' });
    }
  }

  /**
   * Update task status (COMPLETED, PENDING, SKIPPED)
   */
  static async updateTask(req: Request, res: Response): Promise<void> {
    if (!req.user) {
      res.status(401).json({ error: 'Authentication required.' });
      return;
    }

    try {
      const { id, taskId } = req.params;
      const parsed = updateTaskSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: parsed.error.errors[0].message });
        return;
      }

      const plan = await prisma.preparationPlan.findFirst({
        where: { id, userId: req.user.id }
      });

      if (!plan) {
        res.status(404).json({ error: 'Plan not found.' });
        return;
      }

      const task = await prisma.planTask.update({
        where: { id: taskId, planId: id },
        data: {
          status: parsed.data.status as TaskStatus
        }
      });

      // If task is completed and has a linked question, optionally sync to global question status
      if (parsed.data.status === 'COMPLETED' && task.questionId) {
        await prisma.userQuestionProgress.upsert({
          where: {
            userId_questionId: {
              userId: req.user.id,
              questionId: task.questionId
            }
          },
          update: {
            status: ProgressStatus.SOLVED,
            solvedAt: new Date()
          },
          create: {
            userId: req.user.id,
            questionId: task.questionId,
            status: ProgressStatus.SOLVED,
            solvedAt: new Date()
          }
        });
      }

      res.json({ task });
    } catch (err: any) {
      console.error('Error updating plan task:', err);
      res.status(500).json({ error: 'Failed to update plan task.' });
    }
  }

  /**
   * Reschedule overdue tasks
   */
  static async rescheduleOverdue(req: Request, res: Response): Promise<void> {
    if (!req.user) {
      res.status(401).json({ error: 'Authentication required.' });
      return;
    }

    try {
      const { id } = req.params;
      const result = await PlannerService.rescheduleOverdueTasks(id, req.user.id);
      res.json(result);
    } catch (err: any) {
      console.error('Error rescheduling overdue tasks:', err);
      res.status(500).json({ error: err.message || 'Failed to reschedule tasks.' });
    }
  }
}

