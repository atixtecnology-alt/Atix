import cors from 'cors';
import dotenv from 'dotenv';
import express from 'express';
import authRoutes from './routes/auth';
import patientRoutes from './routes/patients';
import invoiceRoutes from './routes/invoices';
import doctorRoutes from './routes/doctors';
import samplesRoutes from './routes/samples';
import inventoryRoutes from './routes/inventory';
import { prisma } from './prisma';

dotenv.config();

const app = express();
const port = Number(process.env.PORT ?? 4000);
const useDb = Boolean(process.env.DATABASE_URL);

app.use(cors({ origin: true, credentials: true }));
app.use(express.json({ limit: '10mb' }));

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.use('/api/auth', authRoutes);
app.use('/api/patients', patientRoutes);
app.use('/api/invoices', invoiceRoutes);
app.use('/api/doctors', doctorRoutes);
app.use('/api/samples', samplesRoutes);
app.use('/api/inventory', inventoryRoutes);

app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error(err);
  res.status(500).json({ message: 'Internal server error.' });
});

app.listen(port, async () => {
  console.log(`Backend listening on http://localhost:${port}`);
  if (useDb) {
    try {
      await prisma.$connect();
      console.log('Connected to the database.');
    } catch (error) {
      console.error('Database connection failed:', error);
    }
  } else {
    console.log('Database is not configured. Running in memory-only mode.');
  }
});
