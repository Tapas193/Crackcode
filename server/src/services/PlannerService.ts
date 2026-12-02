import { PrismaClient, PlanDuration, TaskType, TaskStatus, PlanStatus } from '@prisma/client';

const prisma = new PrismaClient();

export interface CreatePlanInput {
  userId: string;
  companySlug: string;
  duration: 'THIRTY_DAYS' | 'THREE_MONTHS' | 'SIX_MONTHS';
  dailyHours?: number;
  questionsPerDay?: number;
  skillLevel?: 'Beginner' | 'Intermediate' | 'Advanced';
}

export class PlannerService {
  /**
   * Generates a concrete personalized interview preparation roadmap
   */
  static async createPlan(input: CreatePlanInput) {
    const { userId, companySlug, duration, skillLevel = 'Intermediate' } = input;
    const dailyHours = input.dailyHours || 2;
    const questionsPerDay = input.questionsPerDay || Math.min(4, Math.max(1, dailyHours));

    // 1. Fetch company
    const company = await prisma.company.findUnique({
      where: { slug: companySlug }
    });

    if (!company) {
      throw new Error(`Company with slug '${companySlug}' not found.`);
    }

    // 2. Fetch all questions associated with this company, sorted by frequency desc
    // Join with CompanyQuestion and include period recency
    const companyQuestions = await prisma.companyQuestion.findMany({
      where: { companyId: company.id },
      include: {
        question: true
      },
      orderBy: [
        { frequency: 'desc' }
      ]
    });

    if (companyQuestions.length === 0) {
      throw new Error(`No questions available for company ${company.name}.`);
    }

    // 3. Score and prioritize unique questions
    // Recency bonus: thirty-days (+30), three-months (+20), six-months (+10), all (+0)
    const questionScoreMap = new Map<
      string,
      {
        question: typeof companyQuestions[0]['question'];
        score: number;
        frequency: number;
      }
    >();

    for (const cq of companyQuestions) {
      const q = cq.question;
      let recencyBonus = 0;
      if (cq.timePeriod === 'thirty-days') recencyBonus = 35;
      else if (cq.timePeriod === 'three-months') recencyBonus = 25;
      else if (cq.timePeriod === 'six-months') recencyBonus = 15;
      else if (cq.timePeriod === 'more-than-six-months') recencyBonus = 5;

      const baseScore = cq.frequency * 1.5 + recencyBonus;

      if (!questionScoreMap.has(q.id) || questionScoreMap.get(q.id)!.score < baseScore) {
        questionScoreMap.set(q.id, {
          question: q,
          score: baseScore,
          frequency: cq.frequency
        });
      }
    }

    const uniqueRanked = Array.from(questionScoreMap.values()).sort((a, b) => b.score - a.score);

    // Group by difficulty
    const easyPool = uniqueRanked.filter((item) => item.question.difficulty.toLowerCase() === 'easy');
    const mediumPool = uniqueRanked.filter((item) => item.question.difficulty.toLowerCase() === 'medium');
    const hardPool = uniqueRanked.filter((item) => item.question.difficulty.toLowerCase() === 'hard');

    // Determine total days
    const totalDays = duration === 'THIRTY_DAYS' ? 30 : duration === 'THREE_MONTHS' ? 90 : 180;
    const startDate = new Date();
    const endDate = new Date(startDate.getTime() + totalDays * 24 * 60 * 60 * 1000);

    // Create the plan
    const plan = await prisma.preparationPlan.create({
      data: {
        userId,
        companyId: company.id,
        duration: duration as PlanDuration,
        dailyHours,
        questionsPerDay,
        skillLevel,
        startDate,
        endDate,
        status: PlanStatus.ACTIVE
      }
    });

    // 4. Generate Daily Tasks without duplicate question assignments
    const assignedQuestionIds = new Set<string>();
    const tasksToCreate: {
      planId: string;
      questionId: string | null;
      dayNumber: number;
      scheduledDate: Date;
      taskType: TaskType;
      status: TaskStatus;
      title: string;
      description: string;
    }[] = [];

    // Helper to pick next best question with skill & phase weighting
    function pickNextQuestion(preferredDifficulty?: 'Easy' | 'Medium' | 'Hard'): typeof uniqueRanked[0]['question'] | null {
      const pools = preferredDifficulty === 'Easy'
        ? [easyPool, mediumPool, hardPool]
        : preferredDifficulty === 'Hard'
        ? [hardPool, mediumPool, easyPool]
        : [mediumPool, easyPool, hardPool];

      for (const pool of pools) {
        for (const item of pool) {
          if (!assignedQuestionIds.has(item.question.id)) {
            assignedQuestionIds.add(item.question.id);
            return item.question;
          }
        }
      }

      // Fallback: any remaining question
      for (const item of uniqueRanked) {
        if (!assignedQuestionIds.has(item.question.id)) {
          assignedQuestionIds.add(item.question.id);
          return item.question;
        }
      }

      return null;
    }

    for (let day = 1; day <= totalDays; day++) {
      const scheduledDate = new Date(startDate.getTime() + (day - 1) * 24 * 60 * 60 * 1000);

      // Check if day is a weekly revision day (every 7th day)
      const isRevisionDay = day % 7 === 0;

      // Check if day is a mock interview day
      const isMockDay =
        (duration === 'THIRTY_DAYS' && day === 29) ||
        (duration === 'THREE_MONTHS' && (day === 15 || day === 30 || day === 45 || day === 60 || day === 75 || day === 88)) ||
        (duration === 'SIX_MONTHS' && (day % 14 === 0 || day === 178 || day === 179));

      if (isMockDay) {
        tasksToCreate.push({
          planId: plan.id,
          questionId: null,
          dayNumber: day,
          scheduledDate,
          taskType: TaskType.MOCK_INTERVIEW,
          status: TaskStatus.PENDING,
          title: `Full Round Mock Interview — ${company.name}`,
          description: `Simulate a real 45-minute technical round with 2 unrevealed problems under strict time constraints.`
        });
        continue;
      }

      if (isRevisionDay) {
        tasksToCreate.push({
          planId: plan.id,
          questionId: null,
          dayNumber: day,
          scheduledDate,
          taskType: TaskType.REVISION,
          status: TaskStatus.PENDING,
          title: `Week ${Math.floor(day / 7)} Mastery & Revision Checkpoint`,
          description: `Review problems marked for revision, analyze sub-optimal time/space complexities, and re-solve challenging problems from memory.`
        });
        continue;
      }

      // Regular Practice Day
      // Pacing progression:
      // Early third of plan: more Easy/Medium
      // Middle third: heavy Medium
      // Final third: Medium & Hard
      const progressRatio = day / totalDays;
      let preferredDiff: 'Easy' | 'Medium' | 'Hard' = 'Medium';
      if (progressRatio < 0.25) {
        preferredDiff = skillLevel === 'Beginner' ? 'Easy' : 'Medium';
      } else if (progressRatio > 0.7) {
        preferredDiff = skillLevel === 'Advanced' ? 'Hard' : 'Medium';
      }

      for (let qIdx = 0; qIdx < questionsPerDay; qIdx++) {
        const question = pickNextQuestion(preferredDiff);
        if (question) {
          tasksToCreate.push({
            planId: plan.id,
            questionId: question.id,
            dayNumber: day,
            scheduledDate,
            taskType: TaskType.PRACTICE,
            status: TaskStatus.PENDING,
            title: `#${question.externalId} — ${question.title}`,
            description: `Target ${company.name} interview problem (${question.difficulty}, ${question.acceptanceRate}% acceptance). Focus on optimal complexity.`
          });
        }
      }
    }

    // Batch insert tasks
    const CHUNK_SIZE = 250;
    for (let i = 0; i < tasksToCreate.length; i += CHUNK_SIZE) {
      const chunk = tasksToCreate.slice(i, i + CHUNK_SIZE);
      await prisma.planTask.createMany({
        data: chunk
      });
    }

    return await prisma.preparationPlan.findUnique({
      where: { id: plan.id },
      include: {
        company: true,
        tasks: {
          include: {
            question: true
          },
          orderBy: [{ dayNumber: 'asc' }]
        }
      }
    });
  }

  /**
   * Reschedules overdue pending tasks forward to open practice days
   */
  static async rescheduleOverdueTasks(planId: string, userId: string) {
    const plan = await prisma.preparationPlan.findFirst({
      where: { id: planId, userId },
      include: { tasks: true }
    });

    if (!plan) {
      throw new Error('Preparation plan not found or unauthorized.');
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Find pending tasks where scheduledDate < today
    const overdueTasks = plan.tasks.filter(
      (t) => t.status === TaskStatus.PENDING && new Date(t.scheduledDate) < today
    );

    if (overdueTasks.length === 0) {
      return { rescheduledCount: 0, message: 'No overdue tasks found to reschedule.' };
    }

    // Find the max scheduledDate in current tasks
    let maxDate = new Date();
    for (const t of plan.tasks) {
      const d = new Date(t.scheduledDate);
      if (d > maxDate) maxDate = d;
    }

    // Shift overdue tasks forward starting from tomorrow
    let nextDate = new Date(today);
    nextDate.setDate(nextDate.getDate() + 1);

    for (let i = 0; i < overdueTasks.length; i++) {
      const task = overdueTasks[i];
      const targetDate = new Date(nextDate.getTime() + i * 24 * 60 * 60 * 1000);

      await prisma.planTask.update({
        where: { id: task.id },
        data: {
          scheduledDate: targetDate,
          rescheduledCount: { increment: 1 }
        }
      });
    }

    return {
      rescheduledCount: overdueTasks.length,
      message: `Successfully rescheduled ${overdueTasks.length} overdue tasks.`
    };
  }
}

