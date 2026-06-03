import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import * as db from './db.js';
import authRoutes from './routes/authRoutes.js';
import categoryRoutes from './routes/categoryRoutes.js';
import productRoutes from './routes/productRoutes.js';
import customerRoutes from './routes/customerRoutes.js';
import orderRoutes from './routes/orderRoutes.js';
import expenseRoutes from './routes/expenseRoutes.js';
import incomeRoutes from './routes/incomeRoutes.js';
import employeeRoutes from './routes/employeeRoutes.js';
import taskRoutes from './routes/taskRoutes.js';
import reportRoutes from './routes/reportRoutes.js';
import errorHandler from './middleware/errorHandler.js';
import { config } from './config/env.js';

const app = express();
const PORT = config.port;

// 1. Standard Global Middleware
app.use(cors({
  origin: 'http://localhost:3000', // Expressly configure frontend client origin
  credentials: true // Allow secure cookies to be sent cross-origin
}));
app.use(express.json());
app.use(cookieParser());

// 2. Root API check endpoint
app.get('/', (req, res) => {
  res.send('Norvan ERP Corporate API Gateway is running smoothly.');
});

// 3. Database Health Check endpoint
app.get('/api/health', async (req, res, next) => {
  try {
    const dbRes = await db.query('SELECT NOW()');
    res.json({
      status: 'success',
      message: 'Express backend gateway is online',
      database: dbRes.rows[0] ? 'Connected' : 'Disconnected',
      timestamp: new Date()
    });
  } catch (err) {
    next(err); // Forward unexpected errors directly to our centralized error handler!
  }
});

// 4. Mount Application Routes
app.use('/api/auth', authRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/products', productRoutes);
app.use('/api/customers', customerRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/expenses', expenseRoutes);
app.use('/api/income', incomeRoutes);
app.use('/api/employees', employeeRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/reports', reportRoutes);

// 5. Centralized Error Handling Middleware (must be registered last)
app.use(errorHandler);

// 6. Start server listener
const server = app.listen(PORT, () => {
  console.log(`Express corporate server is running on http://localhost:${PORT}`);
});

// 7. Graceful Shutdown & Process Signal Listeners
process.on('unhandledRejection', (reason, promise) => {
  console.error('CRITICAL: Unhandled Rejection at:', promise, 'reason:', reason);
});

process.on('uncaughtException', (err) => {
  console.error('CRITICAL: Uncaught Exception thrown:', err.stack || err);
  gracefulShutdown('UNCAUGHT_EXCEPTION');
});

// Handle kill signals cleanly (for standard VPS and container deployments)
process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));

function gracefulShutdown(signal) {
  console.log(`Received termination signal (${signal}). Initiating graceful server shutdown...`);
  
  server.close(async () => {
    console.log('HTTP gateway server closed.');
    try {
      // Close active pg database pool connections cleanly
      await db.pool.end();
      console.log('PostgreSQL database connection pool closed cleanly.');
      process.exit(0);
    } catch (err) {
      console.error('Error closing PostgreSQL database pool connection:', err);
      process.exit(1);
    }
  });

  // Force close after 10 seconds if closing processes hang
  setTimeout(() => {
    console.error('Could not close active connection pools in time. Force exiting node process.');
    process.exit(1);
  }, 10000);
}
