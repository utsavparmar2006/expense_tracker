import jwt from 'jsonwebtoken';
import { config } from '../config/env.js';

/**
 * Authentication Authorization Middleware (verifies Access Token claims)
 */
export function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  // Expect format: "Bearer <token>"
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Access token is required. Authorization header missing.' });
  }

  try {
    const secret = config.jwt.accessTokenSecret;
    
    // Verify cryptographic signature and decode token claims
    const decoded = jwt.verify(token, secret);
    
    // Guard: Ensure decoded user ID is a valid integer to avoid PostgreSQL type casting crashes
    if (!decoded.id || isNaN(parseInt(decoded.id))) {
      return res.status(403).json({ error: 'Access token claims are invalid.' });
    }
    
    // Attach decoded user claims ({ id, email, role }) to the request context
    req.user = decoded;
    next();
  } catch (err) {
    console.warn('JWT authorization verification failed:', err.message);
    return res.status(403).json({ error: 'Access token is invalid or expired.' });
  }
}

/**
 * Role-Based Access Control (RBAC) permission validator
 * @param {string|string[]} roles
 */
export function requireRole(roles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required.' });
    }

    const hasRole = Array.isArray(roles)
      ? roles.includes(req.user.role)
      : req.user.role === roles;

    if (!hasRole) {
      return res.status(403).json({ error: 'Access forbidden. Insufficient role permissions.' });
    }
    next();
  };
}
