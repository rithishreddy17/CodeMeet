// backend/src/services/authService.js
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import config from '../config/jwt.js';

export const register = async (userData) => {
  const user = new User(userData);
  await user.save();
  const token = jwt.sign({ id: user._id, role: user.role }, config.secret, { expiresIn: config.expiresIn });
  return { user, token };
};

export const login = async ({ email, password }) => {
  const user = await User.findOne({ email });
  if (!user || !(await user.comparePassword(password))) {
    throw new Error('Invalid credentials');
  }
  const token = jwt.sign({ id: user._id, role: user.role }, config.secret, { expiresIn: config.expiresIn });
  return { user, token };
};