import dotenv from 'dotenv';

dotenv.config();

export const env = {
  port: Number(process.env.PORT) || 43124,
  mongodbUri: process.env.MONGODB_URI || '',
  jwtSecret: process.env.JWT_SECRET || 'dev-only-jwt-secret-change-in-production',
  hmacSecret: process.env.HMAC_SECRET || 'dev-only-hmac-secret',
  publicAppUrl: process.env.PUBLIC_APP_URL || 'http://127.0.0.1:43123',
  corsOrigin: process.env.CORS_ORIGIN || 'http://127.0.0.1:43123',
  nodeEnv: process.env.NODE_ENV || 'development',
  seedOnStart: process.env.SEED_ON_START === 'true',
};