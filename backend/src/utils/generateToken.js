import jwt from 'jsonwebtoken';
import { config } from '../config/env.js';

/**
 * Generate a short-lived Access Token
 * @param {object} user
 * @returns {string}
 */
export function generateAccessToken(user) {
  return jwt.sign(
    { id: user.id, email: user.email, role: user.role },
    config.jwt.accessTokenSecret,
    { expiresIn: config.jwt.accessTokenExpiry }
  );
}

/**
 * Generate a long-lived Refresh Token
 * @param {object} user
 * @returns {string}
 */
export function generateRefreshToken(user) {
  return jwt.sign(
    { id: user.id },
    config.jwt.refreshTokenSecret,
    { expiresIn: config.jwt.refreshTokenExpiry }
  );
}
