import { Request, Response } from 'express';
import { PrismaClient, VerificationStatus } from '@prisma/client';
import { z } from 'zod';

const prisma = new PrismaClient();

// Strictest URL validation: ensures it's a real Codeforces problemset or contest URL
const CODEFORCES_URL_REGEX = /^https?:\/\/(www\.)?codeforces\.com\/(problemset\/problem\/\d+\/[A-Za-z0-9]+|contest\/\d+\/problem\/[A-Za-z0-9]+|gym\/\d+\/problem\/[A-Za-z0-9]+)/;

const suggestMappingSchema = z.object({
  questionId: z.string().min(1, 'Question ID is required'),
  codeforcesUrl: z
    .string()
    .url('Invalid URL')
    .refine((url) => CODEFORCES_URL_REGEX.test(url), {
      message: 'Must be a valid Codeforces problem URL (e.g., https://codeforces.com/problemset/problem/1/A)'
    }),
  cfProblemName: z.string().min(2, 'Problem name is required')
});

const verifySchema = z.object({
  status: z.enum(['VERIFIED', 'REJECTED'])
});

export class CodeforcesController {
  /**
   * Get all verified mappings
   */
  static async getVerified(req: Request, res: Response): Promise<void> {
    try {
      const mappings = await prisma.codeforcesMapping.findMany({
        where: { verificationStatus: VerificationStatus.VERIFIED },
        include: {
          question: {
            select: { id: true, externalId: true, title: true, difficulty: true }
          }
        },
        orderBy: [{ question: { externalId: 'asc' } }]
      });

      res.json({
        data: mappings.map((m) => ({
          id: m.id,
          questionId: m.question.id,
          externalId: m.question.externalId,
          title: m.question.title,
          difficulty: m.question.difficulty,
          codeforcesUrl: m.codeforcesUrl,
          cfProblemName: m.cfProblemName,
          status: m.verificationStatus
        }))
      });
    } catch (err: any) {
      console.error('Error fetching verified Codeforces mappings:', err);
      res.status(500).json({ error: 'Failed to retrieve Codeforces mappings.' });
    }
  }

  /**
   * Submit community mapping for review
   */
  static async suggestMapping(req: Request, res: Response): Promise<void> {
    try {
      const parsed = suggestMappingSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: parsed.error.errors[0].message });
        return;
      }

      const { questionId, codeforcesUrl, cfProblemName } = parsed.data;

      // Extract contestId and index if possible
      const match = codeforcesUrl.match(/problem\/(\d+)\/([A-Za-z0-9]+)/);
      const cfContestId = match ? match[1] : null;
      const cfIndex = match ? match[2] : null;

      const mapping = await prisma.codeforcesMapping.upsert({
        where: {
          questionId_codeforcesUrl: {
            questionId,
            codeforcesUrl
          }
        },
        update: {
          cfProblemName,
          cfContestId,
          cfIndex
        },
        create: {
          questionId,
          codeforcesUrl,
          cfProblemName,
          cfContestId,
          cfIndex,
          verificationStatus: VerificationStatus.PENDING,
          source: 'USER_SUBMISSION',
          submittedByUserId: req.user ? req.user.id : null
        }
      });

      res.status(201).json({
        message: 'Codeforces equivalent submitted for review. Thank you!',
        mapping
      });
    } catch (err: any) {
      console.error('Error submitting Codeforces mapping:', err);
      res.status(500).json({ error: 'Failed to submit Codeforces mapping.' });
    }
  }

  /**
   * Admin view pending submissions
   */
  static async getSubmissions(req: Request, res: Response): Promise<void> {
    try {
      const submissions = await prisma.codeforcesMapping.findMany({
        where: { verificationStatus: VerificationStatus.PENDING },
        include: {
          question: true,
          submittedByUser: {
            select: { id: true, name: true, email: true }
          }
        },
        orderBy: [{ createdAt: 'desc' }]
      });

      res.json({ data: submissions });
    } catch (err: any) {
      res.status(500).json({ error: 'Failed to retrieve submissions.' });
    }
  }

  /**
   * Admin verify or reject submission
   */
  static async updateStatus(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const parsed = verifySchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: parsed.error.errors[0].message });
        return;
      }

      const updated = await prisma.codeforcesMapping.update({
        where: { id },
        data: {
          verificationStatus: parsed.data.status as VerificationStatus
        }
      });

      res.json({ mapping: updated });
    } catch (err: any) {
      res.status(500).json({ error: 'Failed to update mapping verification status.' });
    }
  }
}

