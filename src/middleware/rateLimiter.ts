import rateLimit from 'express-rate-limit';

export const leadCreationLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: 'Příliš mnoho požadavků. Zkuste to později.',
  },
});
