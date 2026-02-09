import express from 'express';
import { createRoom, endRoom, getRoom, joinRoom } from '../controller/room.controller.js';
import protect from '../middleware/auth.middleware.js';

const router = express.Router();

router.use(protect); // all room routes require authentication

router.post('/', createRoom);
router.get('/:roomId', getRoom);
router.post('/:roomId/join', joinRoom);
router.patch('/:roomId/end', endRoom);

export default router;