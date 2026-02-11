import { Request, Response, NextFunction } from 'express';

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateLeadInput(req: Request, res: Response, next: NextFunction): void {
  const { name, email, gdpr_consent, source } = req.body;

  // Validate name
  if (!name || typeof name !== 'string' || name.trim().length === 0) {
    res.status(400).json({ success: false, error: 'Jméno je povinné' });
    return;
  }
  if (name.trim().length > 255) {
    res.status(400).json({ success: false, error: 'Jméno může mít maximálně 255 znaků' });
    return;
  }

  // Validate email
  if (!email || typeof email !== 'string' || email.trim().length === 0) {
    res.status(400).json({ success: false, error: 'Email je povinný' });
    return;
  }
  const normalizedEmail = email.trim().toLowerCase();
  if (normalizedEmail.length > 255) {
    res.status(400).json({ success: false, error: 'Email může mít maximálně 255 znaků' });
    return;
  }
  if (!EMAIL_REGEX.test(normalizedEmail)) {
    res.status(400).json({ success: false, error: 'Neplatný email' });
    return;
  }

  // Validate gdpr_consent
  if (gdpr_consent !== true) {
    res.status(400).json({ success: false, error: 'Souhlas se zpracováním údajů je povinný' });
    return;
  }

  // Validate source
  if (!source || typeof source !== 'string' || source.trim().length === 0) {
    res.status(400).json({ success: false, error: 'Zdroj je povinný' });
    return;
  }

  // Sanitize and normalize inputs
  req.body.name = escapeHtml(name.trim());
  req.body.email = normalizedEmail;
  req.body.source = source.trim();

  next();
}
