import dotenv from 'dotenv';
dotenv.config();

export const config = {
  port: parseInt(process.env.PORT || '5001'),

  // PostgreSQL Database Configurations
  db: {
    connectionString: process.env.DATABASE_URL,
    user: process.env.PGUSER || 'postgres',
    host: process.env.PGHOST || 'localhost',
    database: process.env.PGDATABASE || 'expense_tracker',
    password: process.env.PGPASSWORD || 'postgres',
    port: parseInt(process.env.PGPORT || '5432'),
  },

  // JWT Secret and Expiration configurations
  jwt: {
    accessTokenSecret: process.env.ACCESS_TOKEN_SECRET || 'utsav123',
    accessTokenExpiry: process.env.ACCESS_TOKEN_EXPIRY || '1d',
    refreshTokenSecret: process.env.REFRESH_TOKEN_SECRET || 'utsav_parmar',
    refreshTokenExpiry: process.env.REFRESH_TOKEN_EXPIRY || '10d',
  }
};
