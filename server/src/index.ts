import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import { CONFIG } from './config/index.js';
import apiRouter from './routes/index.js';

const app = express();

// Middlewares
app.use(
  cors({
    origin: [CONFIG.FRONTEND_URL, 'http://localhost:5173', 'http://127.0.0.1:5173'],
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Admin-Key']
  })
);

app.use(cookieParser());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Health Check
app.get('/api/health', (req: Request, res: Response) => {
  res.json({
    status: 'OK',
    timestamp: new Date().toISOString(),
    service: 'CRACKCODE Backend API',
    uptime: process.uptime()
  });
});

// API Routes
app.use('/api', apiRouter);

// Global Error Handler
app.use((err: any, req: Request, res: Response, next: NextFunction) => {
  console.error('[CRACKCODE Error Handler]:', err);
  const status = err.status || 500;
  const message = err.message || 'Internal Server Error';
  res.status(status).json({ error: message });
});

app.listen(CONFIG.PORT, () => {
  console.log(`===============================================`);
  console.log(`🚀 CRACKCODE Server running on port ${CONFIG.PORT}`);
  console.log(`📡 Health Check: http://localhost:${CONFIG.PORT}/api/health`);
  console.log(`⚡ Environment: ${CONFIG.NODE_ENV}`);
  console.log(`===============================================`);
});

export default app;

