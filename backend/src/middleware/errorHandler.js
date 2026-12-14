import { env } from '../config/env.js';

export function errorHandler(err, _req, res, _next) {
  console.error(err);
  const status = err.status || 500;
  const message = status === 500 && env.nodeEnv === 'production' ? 'Internal server error' : err.message || 'Internal server error';
  res.status(status).json({ success: false, message });
}