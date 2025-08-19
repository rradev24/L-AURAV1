import { Router, Request, Response } from 'express';
import { PrismaClient } from '../../generated/prisma';
import { z } from 'zod';
import { authenticate } from '../middleware/auth';

const completionSchema = z.object({
  ritualId: z.string().min(1),
  note: z.string().optional(),
});

export function ritualRouter(prisma: PrismaClient) {
  const router = Router();

  router.get('/', async (_req: Request, res: Response) => {
    const rituals = await prisma.ritual.findMany({ orderBy: { createdAt: 'desc' } });
    res.json(rituals);
  });

  router.get('/by-product/:productId', async (req: Request, res: Response) => {
    const rituals = await prisma.ritual.findMany({
      where: { productId: req.params.productId },
      orderBy: { createdAt: 'asc' },
    });
    res.json(rituals);
  });

  router.post('/complete', authenticate, async (req: Request, res: Response) => {
    const parsed = completionSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: parsed.error.issues });
    const userId = (req as any).userId || null; // placeholder until auth middleware
    if (!userId) return res.status(401).json({ error: 'Unauthorized' });
    const { ritualId, note } = parsed.data;
    const completion = await prisma.ritualCompletion.create({
      data: { userId, ritualId, note },
    });
    res.status(201).json(completion);
  });

  return router;
}

