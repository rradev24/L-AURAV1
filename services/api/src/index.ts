import 'dotenv/config';
import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import pino from 'pino';
import { PrismaClient } from '../generated/prisma';
import { authRouter } from './routes/auth';
import { ritualRouter } from './routes/rituals';
import { productRouter } from './routes/products';
import { mantraRouter } from './routes/mantras';

const logger = pino({ transport: { target: 'pino-pretty' } });
const app = express();
const prisma = new PrismaClient();

app.use(helmet());
app.use(cors());
app.use(express.json());

app.get('/health', async (_req: Request, res: Response) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ ok: false });
  }
});

app.use('/auth', authRouter(prisma));
app.use('/rituals', ritualRouter(prisma));
app.use('/products', productRouter(prisma));
app.use('/mantras', mantraRouter(prisma));

// eslint-disable-next-line @typescript-eslint/no-unused-vars
app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  logger.error(err);
  res.status(500).json({ error: 'Internal Server Error' });
});

const port = process.env.PORT ? Number(process.env.PORT) : 4000;
app.listen(port, () => {
  logger.info(`API listening on :${port}`);
});

