import dotenv from 'dotenv';
dotenv.config();

export const CONFIG = {
  PORT: process.env.PORT ? parseInt(process.env.PORT, 10) : 5001,
  DATABASE_URL: process.env.DATABASE_URL || 'postgresql://postgres:postgres@localhost:5432/crackcode_db',
  JWT_SECRET: process.env.JWT_SECRET || 'dev_jwt_secret_change_in_production',
  ADMIN_SECRET_KEY: process.env.ADMIN_SECRET_KEY || 'dev_admin_secret_change_in_production',
  FRONTEND_URL: process.env.FRONTEND_URL || 'http://localhost:5173',
  NODE_ENV: process.env.NODE_ENV || 'development',
  DATASET_LOCAL_PATH: process.env.DATASET_LOCAL_PATH || '../leetcode-dataset'
};
