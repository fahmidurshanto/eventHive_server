import express, { Application, Request, Response } from 'express';
import { errorHandler } from './middleware/error.middleware';

const app: Application = express();

app.use(express.json());

// Health check
app.get('/health', (_req: Request, res: Response) => {
  res.status(200).json({ success: true, message: 'EventHive API is running', data: null });
});

// 404 handler
app.use((_req: Request, res: Response) => {
  res.status(404).json({ success: false, message: 'Route not found' });
});

// Global error handler
app.use(errorHandler);

export default app;

