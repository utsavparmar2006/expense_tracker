import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import * as User from '../models/userModel.js';
import { generateAccessToken, generateRefreshToken } from '../utils/generateToken.js';
import { config } from '../config/env.js';

// Helper to set refresh token in an HTTP-Only secure cookie
function setRefreshTokenCookie(res, refreshToken) {
  res.cookie('norvan_refreshToken', refreshToken, {
    httpOnly: true, // Cannot be read or stolen by browser/client-side JS
    secure: process.env.NODE_ENV === 'production', // true in production
    sameSite: 'strict', // Protect against CSRF attacks
    maxAge: 10 * 24 * 60 * 60 * 1000 // 10 days in milliseconds
  });
}

/**
 * Handle user registration
 */
export async function register(req, res) {
  const { first_name, last_name, email, phone, password, role, profile_image } = req.body;

  if (!first_name || !email || !password) {
    return res.status(400).json({ error: 'First name, email, and password are required fields.' });
  }

  try {
    const existingUser = await User.findByEmail(email);
    if (existingUser) {
      return res.status(400).json({ error: 'A user with this email address is already registered.' });
    }

    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(password, saltRounds);

    const newUser = await User.createUser({
      first_name,
      last_name,
      email,
      phone,
      password: hashedPassword,
      role: role || 'employee',
      profile_image
    });

    const accessToken = generateAccessToken(newUser);
    const refreshToken = generateRefreshToken(newUser);

    // Set secure HTTP-Only cookie in client browser
    setRefreshTokenCookie(res, refreshToken);

    res.status(201).json({
      message: 'User registered successfully!',
      accessToken,
      refreshToken, // Also return in body for visual console/debugging reviews
      user: newUser
    });
  } catch (err) {
    console.error('Registration process failed:', err);
    res.status(500).json({ error: 'Failed to register user. Database or server error.' });
  }
}

/**
 * Handle user login
 */
export async function login(req, res) {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required fields.' });
  }

  try {
    const user = await User.findByEmail(email);
    if (!user) {
      return res.status(401).json({ error: 'Invalid email address or password credentials.' });
    }

    if (user.is_active === false) {
      return res.status(403).json({ error: 'This user account is currently deactivated.' });
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return res.status(401).json({ error: 'Invalid email address or password credentials.' });
    }

    await User.updateLastLogin(user.id);

    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user);

    // Set secure HTTP-Only cookie in client browser
    setRefreshTokenCookie(res, refreshToken);

    const userProfile = {
      id: user.id,
      first_name: user.first_name,
      last_name: user.last_name,
      email: user.email,
      phone: user.phone,
      role: user.role,
      profile_image: user.profile_image,
      is_active: user.is_active,
      created_at: user.created_at
    };

    res.status(200).json({
      message: 'Login successful!',
      accessToken,
      refreshToken, // Also return in body for visual console/debugging reviews
      user: userProfile
    });
  } catch (err) {
    console.error('Login process failed:', err);
    res.status(500).json({ error: 'Failed to login user. Database or server error.' });
  }
}

/**
 * Handle token refreshing (Reads refreshToken from secure cookies, yields new accessToken)
 */
export async function refresh(req, res) {
  // 1. Read Refresh Token directly from incoming secure browser cookies
  const refreshToken = req.cookies.norvan_refreshToken;

  if (!refreshToken) {
    return res.status(401).json({ error: 'Refresh token is missing from cookies. Please login again.' });
  }

  try {
    // 2. Verify signature
    const secret = config.jwt.refreshTokenSecret;
    const decoded = jwt.verify(refreshToken, secret);

    // Guard: Ensure decoded user ID is a valid integer to avoid PostgreSQL type casting crashes
    if (!decoded.id || isNaN(parseInt(decoded.id))) {
      return res.status(401).json({ error: 'Refresh token claims are invalid. Please login again.' });
    }

    // 3. Validate user presence and state
    const user = await User.findById(decoded.id);
    if (!user) {
      return res.status(404).json({ error: 'User not found.' });
    }

    if (user.is_active === false) {
      return res.status(403).json({ error: 'This user account has been deactivated.' });
    }

    // 4. Generate new access token
    const newAccessToken = generateAccessToken(user);

    res.status(200).json({
      accessToken: newAccessToken
    });
  } catch (err) {
    console.error('Token refresh process failed:', err);
    res.status(401).json({ error: 'Invalid or expired refresh token. Please login again.' });
  }
}

/**
 * Handle user logout (Clears secure cookies)
 */
export async function logout(req, res) {
  res.clearCookie('norvan_refreshToken', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict'
  });
  res.status(200).json({ message: 'Logged out successfully!' });
}

/**
 * Retrieve current logged-in user profile details (protected route)
 */
export async function getProfile(req, res) {
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ error: 'User profile not found.' });
    }
    res.status(200).json({
      status: 'success',
      user
    });
  } catch (err) {
    console.error('Failed to retrieve user profile:', err);
    res.status(500).json({ error: 'Server error retrieving profile.' });
  }
}

/**
 * Update current logged-in user profile details (protected route)
 */
export async function updateProfile(req, res) {
  const { first_name, last_name, phone, profile_image } = req.body;

  if (!first_name) {
    return res.status(400).json({ error: 'First name is a required field.' });
  }

  try {
    const updatedUser = await User.updateUser(req.user.id, {
      first_name,
      last_name,
      phone,
      profile_image
    });

    if (!updatedUser) {
      return res.status(404).json({ error: 'User not found.' });
    }

    res.status(200).json({
      status: 'success',
      message: 'Profile updated successfully!',
      user: updatedUser
    });
  } catch (err) {
    console.error('Failed to update user profile:', err);
    res.status(500).json({ error: 'Server error updating profile.' });
  }
}
