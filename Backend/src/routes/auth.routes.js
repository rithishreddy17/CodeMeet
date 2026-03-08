import express from 'express';
import {
  register,
  login,
  adminLogin,
  updateProfile,
  changePassword
} from '../controller/auth.controller.js';
import protect from '../middleware/auth.middleware.js';

const router = express.Router();

router.post('/register', register);
router.post('/login', login);
router.post('/admin-login', adminLogin);
router.put('/profile', protect, updateProfile);
router.put('/change-password', protect, changePassword);

export default router;