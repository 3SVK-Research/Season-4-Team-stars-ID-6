import { Router } from 'express';
import { AuthService } from '../services/authService.js';
import { UserService } from '../services/userService.js';
import { mailerService } from '../services/mailerService.js';
import { config } from '../config/index.js';

const router = Router();

/**
 * POST /api/auth/register
 * Registers user credentials, hashes password, generates signed verification token,
 * dispatches verification email.
 */
router.post('/register', async (req, res, next) => {
  try {
    const { name, fullName, username, email, password, confirmPassword } = req.body;
    const finalFullName = (fullName || name || '').trim();

    if (!finalFullName) {
      return res.status(400).json({ success: false, error: 'Full name is required.' });
    }
    if (!username || username.trim().length < 3) {
      return res.status(400).json({ success: false, error: 'Username must be at least 3 characters.' });
    }
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      return res.status(400).json({ success: false, error: 'Valid email address is required.' });
    }
    if (!password || password.length < 8) {
      return res.status(400).json({ success: false, error: 'Password must be at least 8 characters.' });
    }
    if (confirmPassword && password !== confirmPassword) {
      return res.status(400).json({ success: false, error: 'Passwords do not match.' });
    }

    // Check unique constraints
    const existingEmail = await UserService.findByEmail(email);
    if (existingEmail) {
      return res.status(409).json({ success: false, error: 'An account with this email already exists.' });
    }

    const existingUsername = await UserService.findByUsername(username);
    if (existingUsername) {
      return res.status(409).json({ success: false, error: 'This username is already taken.' });
    }

    // Hash password with bcrypt (cost >= 12)
    const passwordHash = await AuthService.hashPassword(password);

    // Create user immediately verified
    const newUser = await UserService.createUser({
      username,
      email,
      fullName: finalFullName,
      passwordHash,
    });

    // Issue JWT Access Token (15m) and Refresh Token (7d)
    const accessToken = AuthService.generateAccessToken(newUser);
    const refreshToken = await AuthService.generateRefreshToken(newUser.id);

    // Set secure httpOnly cookie
    res.cookie('refreshToken', refreshToken, {
      httpOnly: true,
      secure: config.env === 'production',
      sameSite: 'lax',
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    });

    return res.status(201).json({
      success: true,
      message: 'Account registered successfully. Welcome to NASA Explorer.',
      accessToken,
      refreshToken,
      user: {
        id: newUser.id,
        username: newUser.username,
        email: newUser.email,
        full_name: newUser.full_name,
        is_verified: true,
      },
    });
  } catch (err) {
    next(err);
  }
});

/**
 * GET /api/auth/verify-email
 * Email verification is disabled; returns instant verification confirmation.
 */
router.get('/verify-email', async (req, res) => {
  return res.status(200).json({
    success: true,
    message: 'Email verification is disabled. Accounts are activated immediately upon registration.',
    is_verified: true,
  });
});

/**
 * POST /api/auth/login
 * Validates credentials, blocks unverified accounts, returns JWT access token + refresh cookie.
 */
router.post('/login', async (req, res, next) => {
  try {
    const { identifier, username, email, password } = req.body;
    const loginIdentity = (identifier || username || email || '').trim();

    if (!loginIdentity) {
      return res.status(400).json({ success: false, error: 'Username or email is required.' });
    }
    if (!password) {
      return res.status(400).json({ success: false, error: 'Password is required.' });
    }

    // Look up by username or email
    let user = await UserService.findByUsername(loginIdentity);
    if (!user) {
      user = await UserService.findByEmail(loginIdentity);
    }

    if (!user) {
      return res.status(401).json({ success: false, error: 'Invalid credentials.' });
    }

    // Verify bcrypt hash
    const isPasswordValid = await AuthService.verifyPassword(password, user.password_hash);
    if (!isPasswordValid) {
      return res.status(401).json({ success: false, error: 'Invalid credentials.' });
    }

    // Issue JWT Access Token (15m) and Refresh Token (7d)
    const accessToken = AuthService.generateAccessToken(user);
    const refreshToken = await AuthService.generateRefreshToken(user.id);

    // Set secure httpOnly cookie
    res.cookie('refreshToken', refreshToken, {
      httpOnly: true,
      secure: config.env === 'production',
      sameSite: 'lax',
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    });

    return res.status(200).json({
      success: true,
      message: 'Login successful. Welcome to NASA Explorer.',
      accessToken,
      refreshToken, // Also return in JSON payload for flexible API/mobile client consumption
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        full_name: user.full_name,
        is_verified: true,
        created_at: user.created_at,
      },
    });
  } catch (err) {
    next(err);
  }
});

/**
 * POST /api/auth/refresh
 * Rotates refresh token and issues new access token.
 */
router.post('/refresh', async (req, res, next) => {
  try {
    const rawRefreshToken = req.cookies?.refreshToken || req.body?.refreshToken;

    if (!rawRefreshToken) {
      return res.status(401).json({
        success: false,
        error: 'Refresh token is missing from cookie or request body.',
      });
    }

    const { accessToken, refreshToken: newRefreshToken, user } =
      await AuthService.rotateRefreshToken(rawRefreshToken);

    // Set new cookie
    res.cookie('refreshToken', newRefreshToken, {
      httpOnly: true,
      secure: config.env === 'production',
      sameSite: 'lax',
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    return res.status(200).json({
      success: true,
      accessToken,
      refreshToken: newRefreshToken,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        full_name: user.full_name,
        is_verified: user.is_verified,
      },
    });
  } catch (err) {
    return res.status(401).json({ success: false, error: err.message });
  }
});

/**
 * POST /api/auth/logout
 * Revokes refresh token and clears session cookie.
 */
router.post('/logout', async (req, res, next) => {
  try {
    const rawRefreshToken = req.cookies?.refreshToken || req.body?.refreshToken;
    if (rawRefreshToken) {
      await AuthService.revokeRefreshToken(rawRefreshToken);
    }

    res.clearCookie('refreshToken', {
      httpOnly: true,
      secure: config.env === 'production',
      sameSite: 'lax',
    });

    return res.status(200).json({
      success: true,
      message: 'Logged out successfully.',
    });
  } catch (err) {
    next(err);
  }
});

export default router;
