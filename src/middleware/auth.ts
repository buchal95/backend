import { Request, Response, NextFunction } from 'express';

export function apiKeyAuth(req: Request, res: Response, next: NextFunction): void {
  const apiKey = req.headers['x-api-key'];

  if (!apiKey || apiKey !== process.env.API_KEY) {
    res.status(401).json({ success: false, error: 'Neautorizovaný přístup' });
    return;
  }

  next();
}

export function adminAuth(req: Request, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ success: false, error: 'Neautorizovaný přístup' });
    return;
  }

  const token = authHeader.slice(7);

  if (token !== process.env.ADMIN_API_KEY) {
    res.status(401).json({ success: false, error: 'Neautorizovaný přístup' });
    return;
  }

  next();
}
