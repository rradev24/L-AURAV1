import { Router, Request, Response } from 'express';
import { PrismaClient } from '../../generated/prisma';
import { z } from 'zod';

const productSchema = z.object({
  title: z.string().min(1),
  description: z.string().min(1),
  shopSource: z.enum(['SHOPIFY', 'VINTED', 'FACEBOOK_SHOP', 'INSTAGRAM_MARKET']),
  shopProductId: z.string().min(1),
});

export function productRouter(prisma: PrismaClient) {
  const router = Router();

  router.get('/', async (_req: Request, res: Response) => {
    const products = await prisma.product.findMany({ include: { qrCode: true } });
    res.json(products);
  });

  router.post('/', async (req: Request, res: Response) => {
    const parsed = productSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: parsed.error.issues });
    const product = await prisma.product.create({ data: parsed.data });
    res.status(201).json(product);
  });

  router.post('/:productId/qrcode', async (req: Request, res: Response) => {
    const { productId } = req.params;
    const code = `QR_${productId}_${Date.now()}`;
    try {
      const qr = await prisma.qRCode.create({ data: { code, productId } });
      res.status(201).json(qr);
    } catch (e) {
      res.status(400).json({ error: 'QR already exists for product or invalid product' });
    }
  });

  router.get('/qr/:code', async (req: Request, res: Response) => {
    const qr = await prisma.qRCode.findUnique({
      where: { code: req.params.code },
      include: { product: { include: { rituals: true } } },
    });
    if (!qr) return res.status(404).json({ error: 'Not found' });
    res.json(qr);
  });

  return router;
}

