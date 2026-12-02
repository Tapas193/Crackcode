import { PrismaClient, ProgressStatus, TaskStatus, TaskType } from '@prisma/client';
import { IngestionService } from '../services/IngestionService.js';
import { PlannerService } from '../services/PlannerService.js';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

let passed = 0;
let failed = 0;

function assert(condition: boolean, testName: string) {
  if (condition) {
    console.log(`  ✅ PASS: ${testName}`);
    passed++;
  } else {
    console.error(`  ❌ FAIL: ${testName}`);
    failed++;
  }
}

async function runTests() {
  console.log('\n======================================================');
  console.log('🧪 RUNNING CRACKCODE AUTOMATED TEST SUITE');
  console.log('======================================================\n');

  try {
    // -----------------------------------------------------------------
    // TEST SUITE 1: Dataset Ingestion & Idempotency
    // -----------------------------------------------------------------
    console.log('▶️ TEST SUITE 1: Dataset Ingestion & Idempotency');
    const compCount = await prisma.company.count();
    const qCount = await prisma.question.count();
    const relCount = await prisma.companyQuestion.count();

    assert(compCount === 659, `Total companies in PostgreSQL equals 659 (got ${compCount})`);
    assert(qCount >= 3390, `Total unique canonical questions > 3,390 (got ${qCount})`);
    assert(relCount >= 39900, `Total company-question relations >= 39,900 (got ${relCount})`);

    const google = await prisma.company.findUnique({ where: { slug: 'google' } });
    assert(google !== null && google.totalQuestions > 2000, `Google has > 2000 questions (got ${google?.totalQuestions})`);

    // -----------------------------------------------------------------
    // TEST SUITE 2: Cross-Company Global Progress Synchronization
    // -----------------------------------------------------------------
    console.log('\n▶️ TEST SUITE 2: Cross-Company Global Progress Synchronization');
    // Create test user
    const testEmail = `test_runner_${Date.now()}@crackcode.dev`;
    const passwordHash = await bcrypt.hash('TestPass123!', 10);
    const testUser = await prisma.user.create({
      data: {
        name: 'Test Engineer',
        email: testEmail,
        password: passwordHash
      }
    });
    assert(testUser.id !== undefined, `Created isolated test user (${testUser.email})`);

    // Find Question #1 (Two Sum)
    const twoSum = await prisma.question.findUnique({ where: { externalId: '1' } });
    assert(twoSum !== null, `Found canonical problem #1 (Two Sum)`);

    if (twoSum) {
      // 1. Mark as SOLVED
      await prisma.userQuestionProgress.upsert({
        where: {
          userId_questionId: {
            userId: testUser.id,
            questionId: twoSum.id
          }
        },
        update: { status: ProgressStatus.SOLVED, solvedAt: new Date() },
        create: {
          userId: testUser.id,
          questionId: twoSum.id,
          status: ProgressStatus.SOLVED,
          solvedAt: new Date()
        }
      });

      // 2. Verify Google relationship for Two Sum
      const googleRel = await prisma.companyQuestion.findFirst({
        where: {
          company: { slug: 'google' },
          questionId: twoSum.id,
          timePeriod: 'all'
        }
      });
      assert(googleRel !== null, `Two Sum is linked to Google`);

      // 3. Verify Apple relationship for Two Sum
      const appleRel = await prisma.companyQuestion.findFirst({
        where: {
          company: { slug: 'apple' },
          questionId: twoSum.id,
          timePeriod: 'all'
        }
      });
      assert(appleRel !== null, `Two Sum is linked to Apple`);

      // 4. Verify that the user's progress is ONE record and applies to both
      const userProgress = await prisma.userQuestionProgress.findUnique({
        where: {
          userId_questionId: {
            userId: testUser.id,
            questionId: twoSum.id
          }
        }
      });
      assert(userProgress?.status === ProgressStatus.SOLVED, `Single progress record marks Two Sum as SOLVED globally`);

      // 5. Verify company-specific frequencies remain isolated
      assert(googleRel?.frequency !== undefined && appleRel?.frequency !== undefined, `Google freq (${googleRel?.frequency}%) and Apple freq (${appleRel?.frequency}%) are independently tracked`);
    }

    // -----------------------------------------------------------------
    // TEST SUITE 3: Algorithmic Preparation Planner
    // -----------------------------------------------------------------
    console.log('\n▶️ TEST SUITE 3: Algorithmic Preparation Planner');
    const plan = await PlannerService.createPlan({
      userId: testUser.id,
      companySlug: 'google',
      duration: 'THIRTY_DAYS',
      dailyHours: 2,
      questionsPerDay: 2,
      skillLevel: 'Intermediate'
    });

    assert(plan !== null, `Created 30-day preparation plan for Google`);
    assert(plan?.tasks.length !== undefined && plan.tasks.length > 30, `Plan generated tasks for entire duration (got ${plan?.tasks.length} tasks)`);

    // Check revision checkpoints: Days 7, 14, 21, 28
    const revisionDays = [7, 14, 21, 28];
    for (const d of revisionDays) {
      const task = plan?.tasks.find((t) => t.dayNumber === d);
      assert(task?.taskType === TaskType.REVISION, `Day ${d} is designated as a REVISION checkpoint`);
    }

    // Check mock interview: Day 29
    const mockTask = plan?.tasks.find((t) => t.dayNumber === 29);
    assert(mockTask?.taskType === TaskType.MOCK_INTERVIEW, `Day 29 is designated as a MOCK_INTERVIEW session`);

    // Check zero duplicate question assignments
    const practiceTasks = plan?.tasks.filter((t) => t.questionId !== null) || [];
    const questionIdSet = new Set(practiceTasks.map((t) => t.questionId));
    assert(
      practiceTasks.length === questionIdSet.size,
      `Zero duplicate questions in the plan (${practiceTasks.length} practice tasks, ${questionIdSet.size} unique questions)`
    );

    // Test overdue task rescheduling
    if (plan) {
      // Simulate an overdue task by setting scheduledDate to 3 days ago
      const pastDate = new Date();
      pastDate.setDate(pastDate.getDate() - 3);
      await prisma.planTask.update({
        where: { id: plan.tasks[0].id },
        data: { scheduledDate: pastDate, status: TaskStatus.PENDING }
      });

      const rescheduleResult = await PlannerService.rescheduleOverdueTasks(plan.id, testUser.id);
      assert(rescheduleResult.rescheduledCount >= 1, `Rescheduled overdue task successfully (${rescheduleResult.rescheduledCount} tasks moved forward)`);
    }

    // -----------------------------------------------------------------
    // TEST SUITE 4: Verified Codeforces Integration
    // -----------------------------------------------------------------
    console.log('\n▶️ TEST SUITE 4: Verified Codeforces Integration');
    const verifiedCf = await prisma.codeforcesMapping.findMany({
      where: { verificationStatus: 'VERIFIED' }
    });
    assert(verifiedCf.length >= 10, `At least 10 classic problems have verified Codeforces equivalents (got ${verifiedCf.length})`);

    const twoSumCf = verifiedCf.find((m) => m.questionId === twoSum?.id);
    assert(twoSumCf !== undefined && twoSumCf.codeforcesUrl.includes('codeforces.com'), `Two Sum has verified Codeforces URL: ${twoSumCf?.codeforcesUrl}`);

    // Clean up test user
    await prisma.user.delete({ where: { id: testUser.id } });
    console.log('🧹 Cleaned up isolated test data.');

    console.log('\n======================================================');
    console.log(`📊 TEST RESULTS: ${passed} PASSED | ${failed} FAILED`);
    console.log('======================================================\n');

    if (failed > 0) {
      process.exit(1);
    }
  } catch (err) {
    console.error('Test execution error:', err);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

runTests();

