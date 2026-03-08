import express from 'express';
import {
  getUserStats,
  getAdminUserStats,
  getLeaderboard,
  getAdminDashboardStats
} from '../controller/statsController.js';
import protect from '../middleware/auth.middleware.js';

const router = express.Router();

// All routes require authentication
router.use(protect);

router.get('/user', getUserStats);                    // GET /api/stats/user
router.get('/admin/users', getAdminUserStats);        // GET /api/stats/admin/users
router.get('/admin/dashboard', getAdminDashboardStats); // GET /api/stats/admin/dashboard
router.get('/leaderboard', getLeaderboard);           // GET /api/stats/leaderboard

export default router;
