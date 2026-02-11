import dotenv from 'dotenv';
dotenv.config();

import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import leadRoutes from './routes/leads';
import healthRoutes from './routes/health';
import { disconnectDatabase } from './services/leadService';

const app = express();
const PORT = parseInt(process.env.PORT || '3000', 10);

// Trust proxy — required for rate limiter behind Railway's proxy
app.set('trust proxy', 1);

// Security headers
app.use(helmet());

// CORS
app.use(
  cors({
    origin: process.env.ALLOWED_ORIGIN || '*',
    methods: ['GET', 'POST'],
    allowedHeaders: ['Content-Type', 'x-api-key', 'Authorization'],
  })
);

// Body parsing
app.use(express.json({ limit: '10kb' }));

// Routes
app.use('/api/health', healthRoutes);
app.use('/api/leads', leadRoutes);

// 404 handler
app.use((_req: express.Request, res: express.Response) => {
  res.status(404).json({ success: false, error: 'Endpoint nenalezen' });
});

// Global error handler
app.use(
  (
    err: Error,
    _req: express.Request,
    res: express.Response,
    _next: express.NextFunction
  ) => {
    console.error('Unhandled error:', err);
    res.status(500).json({ success: false, error: 'Interní chyba serveru' });
  }
);

// Start server
const server = app.listen(PORT, '0.0.0.0', () => {
  console.log(
    `Server running on port ${PORT} in ${process.env.NODE_ENV || 'development'} mode`
  );
});

// Graceful shutdown
const gracefulShutdown = async (signal: string) => {
  console.log(`${signal} received. Shutting down gracefully...`);
  server.close(async () => {
    await disconnectDatabase();
    console.log('Server closed');
    process.exit(0);
  });
};

process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));
