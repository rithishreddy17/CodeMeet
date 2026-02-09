import Room from '../models/Room.js';
import Problem from '../models/Problem.js';
import crypto from 'crypto';

export const createRoom = async (req, res) => {
  try {
    const { problemIds, name } = req.body;  // Changed: expect array of problem IDs

    // Validate input
    if (!problemIds || !Array.isArray(problemIds) || problemIds.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'At least one problem ID is required'
      });
    }

    // Check that all problems exist and belong to the current user
    const problems = await Problem.find({
      _id: { $in: problemIds },
      createdBy: req.user.id
    });

    if (problems.length !== problemIds.length) {
      return res.status(400).json({
        success: false,
        message: 'One or more problems not found or do not belong to you'
      });
    }

    // Build problems array with order and status
    const problemsArray = problemIds.map((id, index) => ({
      problem: id,
      order: index,
      status: index === 0 ? 'active' : 'pending'  // First problem is active by default
    }));

    // Generate short unique room code
    const roomId = crypto.randomBytes(4).toString('hex');

    const room = new Room({
      roomId,
      name: name?.trim() || undefined,
      host: req.user.id,
      participants: [req.user.id],
      problems: problemsArray,
      activeProblemIndex: 0
    });

    await room.save();

    // Populate useful data for response
    const populatedRoom = await Room.findById(room._id)
      .populate('host', 'username name avatar')
      .populate('problems.problem', 'title difficulty');

    res.status(201).json({
      success: true,
      message: 'Room created successfully',
      data: {
        roomId: populatedRoom.roomId,
        name: populatedRoom.name,
        host: populatedRoom.host,
        problems: populatedRoom.problems,
        activeProblemIndex: populatedRoom.activeProblemIndex,
        createdAt: populatedRoom.createdAt
      }
    });
  } catch (error) {
    console.error('Create room error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

export const getRoom = async (req, res) => {
  try {
    const room = await Room.findOne({ roomId: req.params.roomId })
      .populate('host', 'username name avatar')
      .populate('participants', 'username name avatar')
      .populate('problems.problem', 'title difficulty description examples tags constraints');

    if (!room) {
      return res.status(404).json({
        success: false,
        message: 'Room not found'
      });
    }

    if (room.status === 'ended') {
      return res.status(403).json({
        success: false,
        message: 'This room has been ended by the host'
      });
    }

    res.json({
      success: true,
      data: room
    });
  } catch (error) {
    console.error('Get room error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

export const joinRoom = async (req, res) => {
  try {
    const room = await Room.findOne({ roomId: req.params.roomId });

    if (!room) {
      return res.status(404).json({
        success: false,
        message: 'Room not found'
      });
    }

    if (room.status !== 'active') {
      return res.status(403).json({
        success: false,
        message: 'This room is no longer active'
      });
    }

    

    // Already in room?
    if (room.participants.some(p => p.toString() === req.user.id)) {
      return res.json({
        success: true,
        message: 'Already in room',
        data: { roomId: room.roomId }
      });
    }

    room.participants.push(req.user.id);
    await room.save();

    res.json({
      success: true,
      message: 'Joined room successfully',
      data: { roomId: room.roomId }
    });
  } catch (error) {
    console.error('Join room error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};


// PATCH /api/rooms/:roomId/end
export const endRoom = async (req, res) => {
  try {
    const room = await Room.findOne({ roomId: req.params.roomId });

    if (!room) {
      return res.status(404).json({
        success: false,
        message: 'Room not found'
      });
    }

    // Only host can end the room
    if (room.host.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Only the host can end the meeting'
      });
    }

    if (room.status !== 'active') {
      return res.status(400).json({
        success: false,
        message: 'Room is already ended'
      });
    }

    // End the room
    room.status = 'ended';
    // Optional: clear participants if you want to force disconnect everyone
    // room.participants = [];
    await room.save();

    // Optional: you can emit socket event to all participants in the room
    // io.to(room.roomId).emit('room-ended', { message: 'The host ended the meeting' });

    // Assuming you have io from socket.io
    // req.io.to(room.roomId).emit('room-ended', {
    //   message: 'The host has ended the meeting',
    //   roomId: room.roomId
    // });

    res.status(200).json({
      success: true,
      message: 'Meeting ended successfully',
      data: { roomId: room.roomId, status: room.status }
    });
  } catch (error) {
    console.error('End room error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};