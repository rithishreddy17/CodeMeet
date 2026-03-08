import express from 'express';
import {
  getAdminProblems,
  getAdminProblemById,
  createAdminProblem,
  updateAdminProblem,
  deleteAdminProblem
} from '../controller/adminProblem.controller.js';
import protect from '../middleware/auth.middleware.js';

const router = express.Router();

// All routes require authentication
router.use(protect);

router.get('/', getAdminProblems);           // GET /api/admin-problems
router.post('/', createAdminProblem);         // POST /api/admin-problems
router.get('/:id', getAdminProblemById);      // GET /api/admin-problems/:id
router.put('/:id', updateAdminProblem);       // PUT /api/admin-problems/:id
router.delete('/:id', deleteAdminProblem);    // DELETE /api/admin-problems/:id

export default router;
