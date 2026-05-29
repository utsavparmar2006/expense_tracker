import pg from 'pg';
import { config } from './config/env.js';

const { Pool } = pg;

// Create connection pool utilizing centralized database configurations
const poolConfig = config.db.connectionString
  ? { connectionString: config.db.connectionString }
  : {
      user: config.db.user,
      host: config.db.host,
      database: config.db.database,
      password: config.db.password,
      port: config.db.port,
    };

const pool = new Pool(poolConfig);

pool.on('connect', () => {
  console.log('PostgreSQL connection pool initialized.');
});

pool.on('error', (err) => {
  console.error('Unexpected error on idle PostgreSQL client', err);
});

export const query = (text, params) => pool.query(text, params);
export { pool };
