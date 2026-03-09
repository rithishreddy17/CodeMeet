import express from 'express';
import {
  getUserStats,
  getAdminUserStats,
  getLeaderboard,
  getAdminDashboardStats,
  getUserRecentActivity,
  getUserAnalytics,
  getUserStreak
} from '../controller/statsController.js';
import protect from '../middleware/auth.middleware.js';

const router = express.Router();

// All routes require authentication
router.use(protect);

router.get('/user', getUserStats);                    // GET /api/stats/user
router.get('/user/recent-activity', getUserRecentActivity); // GET /api/stats/user/recent-activity
router.get('/user/analytics', getUserAnalytics);      // GET /api/stats/user/analytics
router.get('/user/streak', getUserStreak);            // GET /api/stats/user/streak
router.get('/admin/users', getAdminUserStats);        // GET /api/stats/admin/users
router.get('/admin/dashboard', getAdminDashboardStats); // GET /api/stats/admin/dashboard
router.get('/leaderboard', getLeaderboard);           // GET /api/stats/leaderboard

export default router;
