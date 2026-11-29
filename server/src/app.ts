import express, { Request, Response, NextFunction } from 'express';
import path from 'path';
import fs from 'fs';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import { healthRouter } from './routes/health';
import { authRouter } from './routes/auth';
import { categoriesRouter } from './routes/categories';
import { transactionsRouter } from './routes/transactions';
import { adminUsersRouter } from './routes/adminUsers';
import { summaryRouter } from './routes/summary';
import { budgetsRouter } from './routes/budgets';
import { authenticateSession } from './middleware/auth';

// BigInt JSON serialization polyfill
(BigInt.prototype as any).toJSON = function () {
  return Number(this);
};

export const app = express();

// Hardening: disable X-Powered-By and emit baseline security headers (DEF-06 / #94)
app.disable('x-powered-by');
app.use((_req: Request, res: Response, next: NextFunction) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'no-referrer');
  next();
});

// Prevent caching on sensitive API responses (DEF-06 / #94)
app.use('/api', (_req: Request, res: Response, next: NextFunction) => {
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, private');
  res.setHeader('Pragma', 'no-cache');
  res.setHeader('Expires', '0');
  next();
});

app.use(express.json());

// Signed cookies using SESSION_SECRET from environment (SDS Section 4.1)
const sessionSecret = process.env.SESSION_SECRET || 'dev-pocket48-session-secret-at-least-32-chars';
app.use(cookieParser(sessionSecret));

const corsOrigin = process.env.CORS_ORIGIN || 'http://localhost:5173';
app.use(
  cors({
    origin: corsOrigin,
    credentials: true,
  })
);

// Session resolution middleware (populates req.user from signed cookie if valid)
app.use(authenticateSession);

// Mount API routes
app.use('/api', healthRouter);
app.use('/api/auth', authRouter);
app.use('/api/categories', categoriesRouter);
app.use('/api/transactions', transactionsRouter);
app.use('/api/admin/users', adminUsersRouter);
app.use('/api/summary', summaryRouter);
app.use('/api/budgets', budgetsRouter);

// Catch-all JSON 404 for unknown /api/* routes or unsupported HTTP methods (DEF-05 / #93)
app.use('/api', (_req: Request, res: Response) => {
  return res.status(404).json({
    error: {
      code: 'NOT_FOUND',
      message: 'API endpoint not found',
    },
  });
});

// In production, serve built frontend static files if client/dist exists
const clientDistPath = path.resolve(__dirname, '../../client/dist');
if (fs.existsSync(clientDistPath)) {
  app.use(express.static(clientDistPath));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api')) {
      return next();
    }
    res.sendFile(path.join(clientDistPath, 'index.html'));
  });
}

// Structured JSON error handler for malformed JSON bodies and unexpected API errors (DEF-05 / #93)
app.use((err: unknown, req: Request, res: Response, next: NextFunction) => {
  const syntaxErr = err instanceof SyntaxError ? (err as SyntaxError & { status?: number; body?: unknown }) : null;
  if (syntaxErr && syntaxErr.status === 400 && 'body' in syntaxErr) {
    return res.status(400).json({
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Malformed JSON request body',
      },
    });
  }

  if (req.path.startsWith('/api')) {
    return res.status(500).json({
      error: {
        code: 'INTERNAL_ERROR',
        message: 'An unexpected error occurred',
      },
    });
  }

  return next(err);
});
