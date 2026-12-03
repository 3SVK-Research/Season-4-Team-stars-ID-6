import jwt from 'jsonwebtoken';
import { config } from '../config/index.js';
import { UserService } from '../services/userService.js';

export async function requireAuth(req, res, next) {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        error: 'Authentication required. Missing or malformed Bearer token.',
      });
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, config.jwtAccessSecret);

    // Verify user still exists in database
    const user = await UserService.findById(decoded.id);
    if (!user) {
      return res.status(401).json({
        success: false,
        error: 'User account not found.',
      });
    }

    req.user = user;
    next();
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        code: 'TOKEN_EXPIRED',
        error: 'Access token has expired. Please refresh your session.',
      });
    }

    return res.status(401).json({
      success: false,
      error: 'Invalid or forged authentication token.',
    });
  }
}
