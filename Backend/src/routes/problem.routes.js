import express from 'express';
import {
  getMyProblems,
  createProblem,
  deleteProblem,
  getProblemById,
  updateProblem,
  getPracticeProblems
} from '../controller/problem.controller.js';
import protect from '../middleware/auth.middleware.js';

const router = express.Router();

// All routes require authentication
router.use(protect);

router.get('/practice', getPracticeProblems); // GET /api/problems/practice
router.get('/my', getMyProblems);           // GET /api/problems/my
router.post('/', createProblem);            // POST /api/problems
router.delete('/:id', deleteProblem);       // DELETE /api/problems/:id
router.get('/:id', getProblemById);          // GET single problem
router.put('/:id', updateProblem);           // PUT update problem

export default router;