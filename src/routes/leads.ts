import { Router, Request, Response } from 'express';
import { apiKeyAuth, adminAuth } from '../middleware/auth';
import { leadCreationLimiter } from '../middleware/rateLimiter';
import { validateLeadInput } from '../middleware/validate';
import {
  createLead,
  listLeads,
  getAllLeadsForExport,
  DuplicateLeadError,
} from '../services/leadService';
import { leadsToCsv } from '../utils/csv';

const router = Router();

// POST /api/leads
router.post(
  '/',
  leadCreationLimiter,
  apiKeyAuth,
  validateLeadInput,
  async (req: Request, res: Response) => {
    try {
      await createLead({
        name: req.body.name,
        email: req.body.email,
        gdprConsent: req.body.gdpr_consent,
        source: req.body.source,
      });

      res.status(201).json({
        success: true,
        message: 'Lead uložen',
      });
    } catch (error) {
      if (error instanceof DuplicateLeadError) {
        res.status(409).json({
          success: false,
          error: 'Tento email je již zaregistrovaný',
        });
        return;
      }
      console.error('Error creating lead:', error);
      res.status(500).json({ success: false, error: 'Interní chyba serveru' });
    }
  }
);

// GET /api/leads
router.get(
  '/',
  adminAuth,
  async (req: Request, res: Response) => {
    try {
      const source = req.query.source as string | undefined;

      let limit = parseInt(req.query.limit as string, 10) || 50;
      limit = Math.min(Math.max(limit, 1), 500);

      let offset = parseInt(req.query.offset as string, 10) || 0;
      offset = Math.max(offset, 0);

      const sortParam = req.query.sort as string;
      const sort: 'created_at_asc' | 'created_at_desc' =
        sortParam === 'created_at_asc' ? 'created_at_asc' : 'created_at_desc';

      const result = await listLeads({ source, limit, offset, sort });

      res.status(200).json({
        success: true,
        data: result.data,
        total: result.total,
        limit: result.limit,
        offset: result.offset,
      });
    } catch (error) {
      console.error('Error listing leads:', error);
      res.status(500).json({ success: false, error: 'Interní chyba serveru' });
    }
  }
);

// GET /api/leads/export
router.get(
  '/export',
  adminAuth,
  async (req: Request, res: Response) => {
    try {
      const source = req.query.source as string | undefined;
      const leads = await getAllLeadsForExport(source);

      const csvRows = leads.map((lead) => ({
        id: lead.id,
        name: lead.name,
        email: lead.email,
        gdpr_consent: lead.gdprConsent,
        source: lead.source,
        created_at: lead.createdAt,
      }));

      const csv = leadsToCsv(csvRows);

      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', 'attachment; filename="leads.csv"');
      res.status(200).send(csv);
    } catch (error) {
      console.error('Error exporting leads:', error);
      res.status(500).json({ success: false, error: 'Interní chyba serveru' });
    }
  }
);

export default router;
