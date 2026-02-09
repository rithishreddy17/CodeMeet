// backend/src/config/jwt.js (JWT Config)
export default {
  secret: process.env.JWT_SECRET || 'your_jwt_secret_here', // Set in .env
  expiresIn: '1h',
};