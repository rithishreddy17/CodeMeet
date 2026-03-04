import express from 'express';
import {
  createRoom,
  getRoom,
  joinRoom,
  leaveRoom,
  endRoom,
  switchActiveProblem,
  markProblemAccepted
} from '../controller/room.controller.js'; // fixed path (controller → controllers)

import protect from '../middleware/auth.middleware.js';

const router = express.Router();

// Apply authentication middleware to ALL room routes
router.use(protect);

// Room creation & management
router.post('/', createRoom);                          // POST /api/rooms
router.get('/:roomId', getRoom);                       // GET /api/rooms/:roomId

// Join / Leave
router.post('/:roomId/join', joinRoom);                // POST /api/rooms/:roomId/join
router.patch('/:roomId/leave', leaveRoom);             // PATCH /api/rooms/:roomId/leave   ← changed to PATCH for consistency

// End meeting (host only)
router.patch('/:roomId/end', endRoom);                 // PATCH /api/rooms/:roomId/end

// Switch active problem (host only)
router.patch('/:roomId/active-problem', switchActiveProblem);  // PATCH /api/rooms/:roomId/active-problem

router.patch('/:roomId/accept-problem', markProblemAccepted);  // PATCH /api/rooms/:roomId/accept-problem

export default router;