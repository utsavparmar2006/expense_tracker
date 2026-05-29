/**
 * Centralized Express Error Handling Middleware
 */
export default function errorHandler(err, req, res, next) {
  // 1. Log the full stack trace for development/debugging
  console.error('Unhandled server exception caught by middleware:', err.stack || err);

  // 2. Extract error characteristics
  const status = err.statusCode || err.status || 500;
  const message = err.message || 'An unexpected database or server error occurred.';

  // 3. Format structured JSON error response
  res.status(status).json({
    status: 'error',
    statusCode: status,
    message: message,
    // Only surface detailed stack traces in non-production environments
    stack: process.env.NODE_ENV === 'development' ? err.stack : undefined
  });
}
