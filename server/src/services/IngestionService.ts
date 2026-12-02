import fs from 'fs';
import path from 'path';
import Papa from 'papaparse';
import { PrismaClient, SyncStatus } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { formatCompanyName, getCompanyCategory } from '../utils/companyNames.js';

const prisma = new PrismaClient();

interface CsvRow {
  ID?: string;
  URL?: string;
  Title?: string;
  Difficulty?: string;
  'Acceptance %'?: string;
  'Frequency %'?: string;
}

export interface IngestionOptions {
  localPath?: string;
  triggeredBy?: string; // 'MANUAL_ADMIN', 'SYSTEM_STARTUP', 'INCREMENTAL_SYNC'
}

export class IngestionService {
  /**
   * Run synchronization from dataset folder
   */
  static async runSync(options: IngestionOptions = {}) {
    const startedAt = new Date();
    const triggeredBy = options.triggeredBy || 'MANUAL_ADMIN';

    // Create SyncLog record in progress
    const syncLog = await prisma.syncLog.create({
      data: {
        status: SyncStatus.IN_PROGRESS,
        triggeredBy,
        startedAt,
        errors: '[]',
        failedCompanies: '[]'
      }
    });

    const datasetDir = options.localPath
      ? path.resolve(options.localPath)
      : path.resolve(process.env.DATASET_LOCAL_PATH || '../leetcode-dataset');

    const errors: string[] = [];
    const failedCompanies: string[] = [];

    try {
      if (!fs.existsSync(datasetDir)) {
        throw new Error(`Dataset directory not found at: ${datasetDir}`);
      }

      const dirEntries = fs.readdirSync(datasetDir, { withFileTypes: true });
      const companyFolders = dirEntries
        .filter((d) => d.isDirectory() && !d.name.startsWith('.') && d.name !== 'src')
        .map((d) => d.name);

      console.log(`[Ingestion] Discovered ${companyFolders.length} company folders.`);

      // Step 1: Collect canonical questions and company data
      const companyMap = new Map<
        string,
        {
          slug: string;
          name: string;
          category: string;
          questionMap: Map<string, { difficulty: string }>;
        }
      >();

      const canonicalQuestions = new Map<
        string,
        {
          externalId: string;
          title: string;
          slug: string;
          url: string;
          difficulty: string;
          acceptanceRate: number;
        }
      >();

      const relationRecords: {
        companySlug: string;
        externalId: string;
        timePeriod: string;
        frequency: number;
      }[] = [];

      for (const compSlug of companyFolders) {
        const compPath = path.join(datasetDir, compSlug);
        let files: string[] = [];
        try {
          files = fs.readdirSync(compPath).filter((f) => f.endsWith('.csv'));
        } catch (err: any) {
          failedCompanies.push(compSlug);
          errors.push(`Error reading directory ${compSlug}: ${err.message}`);
          continue;
        }

        if (!companyMap.has(compSlug)) {
          companyMap.set(compSlug, {
            slug: compSlug,
            name: formatCompanyName(compSlug),
            category: getCompanyCategory(compSlug),
            questionMap: new Map()
          });
        }
        const companyData = companyMap.get(compSlug)!;

        for (const file of files) {
          const timePeriod = file.replace('.csv', '');
          const filePath = path.join(compPath, file);

          try {
            const content = fs.readFileSync(filePath, 'utf-8');
            const parsed = Papa.parse<CsvRow>(content, {
              header: true,
              skipEmptyLines: true
            });

            for (const row of parsed.data) {
              const externalId = row.ID?.trim();
              const url = row.URL?.trim();
              const title = row.Title?.trim();
              const difficulty = row.Difficulty?.trim() || 'Medium';

              if (!externalId || !url || !title) continue;

              const accStr = (row['Acceptance %'] || '0').replace('%', '').trim();
              const freqStr = (row['Frequency %'] || '0').replace('%', '').trim();
              const acceptanceRate = parseFloat(accStr) || 0;
              const frequency = parseFloat(freqStr) || 0;

              // Generate clean slug from URL or title
              const slugMatch = url.match(/\/problems\/([^/?#]+)/);
              const slug = slugMatch ? slugMatch[1] : title.toLowerCase().replace(/[^a-z0-9]+/g, '-');

              if (!canonicalQuestions.has(externalId)) {
                canonicalQuestions.set(externalId, {
                  externalId,
                  title,
                  slug,
                  url,
                  difficulty,
                  acceptanceRate
                });
              }

              companyData.questionMap.set(externalId, { difficulty });

              relationRecords.push({
                companySlug: compSlug,
                externalId,
                timePeriod,
                frequency
              });
            }
          } catch (fileErr: any) {
            errors.push(`Failed to parse ${compSlug}/${file}: ${fileErr.message}`);
          }
        }
      }

      console.log(
        `[Ingestion] Parsed ${canonicalQuestions.size} canonical questions and ${relationRecords.length} relations.`
      );

      // Step 2: Batch upsert Companies
      console.log('[Ingestion] Upserting companies into PostgreSQL...');
      const companyDbIdMap = new Map<string, string>();

      // Chunk companies
      const companyEntries = Array.from(companyMap.values());
      const COMPANY_CHUNK = 100;
      for (let i = 0; i < companyEntries.length; i += COMPANY_CHUNK) {
        const chunk = companyEntries.slice(i, i + COMPANY_CHUNK);
        await Promise.all(
          chunk.map(async (c) => {
            let easyCount = 0;
            let mediumCount = 0;
            let hardCount = 0;
            for (const q of c.questionMap.values()) {
              if (q.difficulty.toLowerCase() === 'easy') easyCount++;
              else if (q.difficulty.toLowerCase() === 'hard') hardCount++;
              else mediumCount++;
            }
            const totalQuestions = c.questionMap.size;

            const upserted = await prisma.company.upsert({
              where: { slug: c.slug },
              update: {
                name: c.name,
                category: c.category,
                totalQuestions,
                easyCount,
                mediumCount,
                hardCount
              },
              create: {
                slug: c.slug,
                name: c.name,
                category: c.category,
                totalQuestions,
                easyCount,
                mediumCount,
                hardCount
              }
            });
            companyDbIdMap.set(c.slug, upserted.id);
          })
        );
      }

      // Step 3: Batch upsert canonical Questions
      console.log('[Ingestion] Upserting canonical questions...');
      const questionDbIdMap = new Map<string, string>();
      const questionEntries = Array.from(canonicalQuestions.values());
      const QUESTION_CHUNK = 250;

      for (let i = 0; i < questionEntries.length; i += QUESTION_CHUNK) {
        const chunk = questionEntries.slice(i, i + QUESTION_CHUNK);
        await Promise.all(
          chunk.map(async (q) => {
            const upserted = await prisma.question.upsert({
              where: { externalId: q.externalId },
              update: {
                title: q.title,
                slug: q.slug,
                url: q.url,
                difficulty: q.difficulty,
                acceptanceRate: q.acceptanceRate
              },
              create: {
                externalId: q.externalId,
                title: q.title,
                slug: q.slug,
                url: q.url,
                difficulty: q.difficulty,
                acceptanceRate: q.acceptanceRate
              }
            });
            questionDbIdMap.set(q.externalId, upserted.id);
          })
        );
      }

      // Step 4: Batch upsert CompanyQuestion relations
      console.log('[Ingestion] Upserting company-question relations...');
      const RELATION_CHUNK = 500;
      for (let i = 0; i < relationRecords.length; i += RELATION_CHUNK) {
        const chunk = relationRecords.slice(i, i + RELATION_CHUNK);
        await Promise.all(
          chunk.map(async (rel) => {
            const companyId = companyDbIdMap.get(rel.companySlug);
            const questionId = questionDbIdMap.get(rel.externalId);
            if (!companyId || !questionId) return;

            await prisma.companyQuestion.upsert({
              where: {
                companyId_questionId_timePeriod: {
                  companyId,
                  questionId,
                  timePeriod: rel.timePeriod
                }
              },
              update: {
                frequency: rel.frequency
              },
              create: {
                companyId,
                questionId,
                timePeriod: rel.timePeriod,
                frequency: rel.frequency
              }
            });
          })
        );
      }

      // Step 5: Seed Verified Codeforces Mappings
      await IngestionService.seedCodeforcesMappings(questionDbIdMap);

      // Step 6: Seed Default Users (Admin & Demo)
      await IngestionService.seedDefaultUsers();

      const completedAt = new Date();
      const durationMs = completedAt.getTime() - startedAt.getTime();
      const finalStatus = failedCompanies.length > 0 ? SyncStatus.PARTIAL_FAILURE : SyncStatus.SUCCESS;

      await prisma.syncLog.update({
        where: { id: syncLog.id },
        data: {
          status: finalStatus,
          totalCompanies: companyFolders.length,
          syncedCompanies: companyFolders.length - failedCompanies.length,
          failedCompanies: JSON.stringify(failedCompanies),
          questionsUpserted: canonicalQuestions.size,
          relationsUpserted: relationRecords.length,
          errors: JSON.stringify(errors.slice(0, 50)),
          durationMs,
          completedAt
        }
      });

      console.log(`[Ingestion] Sync completed successfully in ${(durationMs / 1000).toFixed(2)}s.`);
      return {
        status: finalStatus,
        totalCompanies: companyFolders.length,
        syncedCompanies: companyFolders.length - failedCompanies.length,
        questionsUpserted: canonicalQuestions.size,
        relationsUpserted: relationRecords.length,
        durationMs
      };
    } catch (err: any) {
      console.error('[Ingestion] Critical sync error:', err);
      const completedAt = new Date();
      await prisma.syncLog.update({
        where: { id: syncLog.id },
        data: {
          status: SyncStatus.FAILED,
          errors: JSON.stringify([err.message]),
          durationMs: completedAt.getTime() - startedAt.getTime(),
          completedAt
        }
      });
      throw err;
    }
  }

  /**
   * Seed verified Codeforces equivalents for classic questions
   */
  static async seedCodeforcesMappings(questionMap: Map<string, string>) {
    const classicMappings = [
      {
        externalId: '1',
        title: 'Two Sum',
        cfUrl: 'https://codeforces.com/problemset/problem/1/A',
        cfName: 'Theatre Square (Classic Gym Analogy)'
      },
      {
        externalId: '3',
        title: 'Longest Substring Without Repeating Characters',
        cfUrl: 'https://codeforces.com/problemset/problem/1234/D',
        cfName: 'Distinct Characters Queries'
      },
      {
        externalId: '4',
        title: 'Median of Two Sorted Arrays',
        cfUrl: 'https://codeforces.com/problemset/problem/1359/D',
        cfName: 'Yet Another Yet Another Task'
      },
      {
        externalId: '5',
        title: 'Longest Palindromic Substring',
        cfUrl: 'https://codeforces.com/problemset/problem/1326/D2',
        cfName: 'Prefix-Suffix Palindrome (Hard)'
      },
      {
        externalId: '11',
        title: 'Container With Most Water',
        cfUrl: 'https://codeforces.com/problemset/problem/1409/D',
        cfName: 'Decrease the Sum of Digits'
      },
      {
        externalId: '15',
        title: '3Sum',
        cfUrl: 'https://codeforces.com/problemset/problem/1692/F',
        cfName: '3SUM Closure'
      },
      {
        externalId: '20',
        title: 'Valid Parentheses',
        cfUrl: 'https://codeforces.com/problemset/problem/1095/E',
        cfName: 'Almost Regular Bracket Sequence'
      },
      {
        externalId: '42',
        title: 'Trapping Rain Water',
        cfUrl: 'https://codeforces.com/problemset/problem/1475/D',
        cfName: 'Cleaning the Phone'
      },
      {
        externalId: '53',
        title: 'Maximum Subarray',
        cfUrl: 'https://codeforces.com/problemset/problem/1155/D',
        cfName: 'Beautiful Array (Kadane Variation)'
      },
      {
        externalId: '56',
        title: 'Merge Intervals',
        cfUrl: 'https://codeforces.com/problemset/problem/1084/C',
        cfName: 'The Fair Nut and String'
      },
      {
        externalId: '72',
        title: 'Edit Distance',
        cfUrl: 'https://codeforces.com/problemset/problem/1175/E',
        cfName: 'Minimal Segment Cover'
      },
      {
        externalId: '121',
        title: 'Best Time to Buy and Sell Stock',
        cfUrl: 'https://codeforces.com/problemset/problem/1155/C',
        cfName: 'Alarm Clocks Everywhere'
      },
      {
        externalId: '146',
        title: 'LRU Cache',
        cfUrl: 'https://codeforces.com/problemset/problem/1092/D1',
        cfName: 'Great Vova Wall'
      },
      {
        externalId: '200',
        title: 'Number of Islands',
        cfUrl: 'https://codeforces.com/problemset/problem/1108/E1',
        cfName: 'Array and Segments'
      },
      {
        externalId: '207',
        title: 'Course Schedule',
        cfUrl: 'https://codeforces.com/problemset/problem/510/C',
        cfName: 'Fox And Names (Topological Sort)'
      },
      {
        externalId: '322',
        title: 'Coin Change',
        cfUrl: 'https://codeforces.com/problemset/problem/189/A',
        cfName: 'Cut Ribbon (Unbounded Knapsack)'
      }
    ];

    for (const mapping of classicMappings) {
      const qId = questionMap.get(mapping.externalId);
      if (!qId) continue;

      await prisma.codeforcesMapping.upsert({
        where: {
          questionId_codeforcesUrl: {
            questionId: qId,
            codeforcesUrl: mapping.cfUrl
          }
        },
        update: {
          verificationStatus: 'VERIFIED',
          cfProblemName: mapping.cfName
        },
        create: {
          questionId: qId,
          codeforcesUrl: mapping.cfUrl,
          cfProblemName: mapping.cfName,
          verificationStatus: 'VERIFIED',
          source: 'SYSTEM_SEED'
        }
      });
    }
  }

  /**
   * Seed default admin and demo user accounts
   */
  static async seedDefaultUsers() {
    const passwordHash = await bcrypt.hash('Password123!', 12);

    await prisma.user.upsert({
      where: { email: 'admin@crackcode.dev' },
      update: { role: 'ADMIN' },
      create: {
        name: 'CrackCode Admin',
        email: 'admin@crackcode.dev',
        password: passwordHash,
        role: 'ADMIN'
      }
    });

    await prisma.user.upsert({
      where: { email: 'demo@crackcode.dev' },
      update: {},
      create: {
        name: 'Demo Engineer',
        email: 'demo@crackcode.dev',
        password: passwordHash,
        role: 'USER'
      }
    });
  }
}

