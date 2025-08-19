import { Router, Request, Response } from 'express';
import { PrismaClient } from '../../generated/prisma';

export function mantraRouter(prisma: PrismaClient) {
  const router = Router();

  router.get('/daily', async (_req: Request, res: Response) => {
    // Very simple placeholder: return the latest MANTRA ritual or static
    const mantra = await prisma.ritual.findFirst({
      where: { type: 'MANTRA' },
      orderBy: { createdAt: 'desc' },
    });
    if (!mantra) return res.json({ text: 'Breathe in presence. Exhale gratitude.' });
    return res.json({ text: mantra.title, description: mantra.description, audioUrl: mantra.audioUrl });
  });

  return router;
}

