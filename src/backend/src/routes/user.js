import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { UserService } from '../services/userService.js';

const router = Router();

// Protect all user routes with requireAuth
router.use(requireAuth);

/**
 * GET /api/user/me
 * Returns complete profile details of the authenticated explorer
 */
router.get('/me', async (req, res, next) => {
  try {
    const user = await UserService.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ success: false, error: 'User profile not found.' });
    }

    res.json({
      success: true,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        full_name: user.full_name,
        is_verified: Boolean(user.is_verified),
        created_at: user.created_at,
        updated_at: user.updated_at,
      },
    });
  } catch (err) {
    next(err);
  }
});

/**
 * GET /api/user/saved-locations
 * Retrieves bookmarked planetary coordinates
 */
router.get('/saved-locations', async (req, res, next) => {
  try {
    const locations = await UserService.getSavedLocations(req.user.id);
    res.json({ success: true, locations });
  } catch (err) {
    next(err);
  }
});

/**
 * POST /api/user/saved-locations
 * Saves a planetary coordinate bookmark
 */
router.post('/saved-locations', async (req, res, next) => {
  try {
    const { body, lat, lon, label } = req.body;
    if (!body || lat === undefined || lon === undefined) {
      return res.status(400).json({ success: false, error: 'Body, lat, and lon are required.' });
    }

    const saved = await UserService.saveLocation(req.user.id, { body, lat: Number(lat), lon: Number(lon), label });
    res.status(201).json({ success: true, location: saved });
  } catch (err) {
    next(err);
  }
});

export default router;
