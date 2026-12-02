import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { IngestionService } from '../services/IngestionService.js';
import { CacheService } from '../services/CacheService.js';

const prisma = new PrismaClient();

export class AdminController {
  /**
   * Trigger manual incremental synchronization
   */
  static async syncCompanies(req: Request, res: Response): Promise<void> {
    try {
      console.log(`[Admin] Sync triggered by ${req.user ? req.user.email : 'Admin Key'}`);
      
      // Invalidate company caches
      CacheService.flush();

      // Run sync in background or await
      const result = await IngestionService.runSync({
        triggeredBy: req.user ? `ADMIN:${req.user.email}` : 'MANUAL_ADMIN_KEY'
      });

      res.json({
        message: 'Dataset synchronization completed successfully.',
        result
      });
    } catch (err: any) {
      console.error('Error during admin company sync:', err);
      res.status(500).json({ error: err.message || 'Synchronization failed.' });
    }
  }

  /**
   * Get latest sync status
   */
  static async getSyncStatus(req: Request, res: Response): Promise<void> {
    try {
      const latestSync = await prisma.syncLog.findFirst({
        orderBy: [{ startedAt: 'desc' }]
      });

      const totalCompanies = await prisma.company.count();
      const totalQuestions = await prisma.question.count();
      const totalRelations = await prisma.companyQuestion.count();

      res.json({
        latestSync,
        counts: {
          totalCompanies,
          totalQuestions,
          totalRelations
        }
      });
    } catch (err: any) {
      res.status(500).json({ error: 'Failed to retrieve sync status.' });
    }
  }

  /**
   * Get sync logs history
   */
  static async getSyncLogs(req: Request, res: Response): Promise<void> {
    try {
      const logs = await prisma.syncLog.findMany({
        orderBy: [{ startedAt: 'desc' }],
        take: 20
      });

      res.json({ logs });
    } catch (err: any) {
      res.status(500).json({ error: 'Failed to retrieve sync logs.' });
    }
  }
}

