// controllers/room.controller.js
import Room from '../models/Room.js';
import Problem from '../models/Problem.js';
import User from '../models/User.js'; // Make sure this is imported
import crypto from 'crypto';

export const createRoom = async (req, res) => {
  try {
    const { problemIds, name } = req.body;

    // Prevent creating new room if user is already in one
    if (req.user.activeRoom) {
      return res.status(403).json({
        success: false,
        message: 'You are already in another room',
        currentRoomId: req.user.activeRoom.roomId
      });
    }

    // Validate input
    if (!problemIds || !Array.isArray(problemIds) || problemIds.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'At least one problem ID is required'
      });
    }

    // Verify all problems exist and belong to the current user
    const problems = await Problem.find({
      _id: { $in: problemIds },
      createdBy: req.user._id
    });

    if (problems.length !== problemIds.length) {
      return res.status(400).json({
        success: false,
        message: 'One or more problems not found or do not belong to you'
      });
    }

    // Build problems array with order and initial status
    const problemsArray = problemIds.map((id, index) => ({
      problem: id,
      order: index,
      status: index === 0 ? 'active' : 'pending'
    }));

    // Generate unique short room code
    const roomId = crypto.randomBytes(4).toString('hex');

    const room = new Room({
      roomId,
      name: name?.trim() || undefined,
      host: req.user._id,
      participants: [req.user._id],
      problems: problemsArray,
      activeProblemIndex: 0
    });

    await room.save();

    // Set active room for the host
    req.user.activeRoom = room._id;
    await req.user.save();

    // Populate response data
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

    // Prevent joining if already in another room
    if (req.user.activeRoom && req.user.activeRoom.toString() !== room?._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'You are already in another room',
        currentRoomId: req.user.activeRoom.roomId
      });
    }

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
    if (room.participants.some(p => p.toString() === req.user._id.toString())) {
      return res.json({
        success: true,
        message: 'Already in room',
        data: { roomId: room.roomId }
      });
    }

    // Add user to participants
    room.participants.push(req.user._id);
    await room.save();

    // Set active room for the user
    req.user.activeRoom = room._id;
    await req.user.save();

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

export const endRoom = async (req, res) => {
  try {
    const room = await Room.findOne({ roomId: req.params.roomId });

    if (!room) {
      return res.status(404).json({
        success: false,
        message: 'Room not found'
      });
    }

    if (room.host.toString() !== req.user._id.toString()) {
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

    // Mark room as ended
    room.status = 'ended';

    // Remove all participants
    room.participants = [];

    await room.save();

    // Clear activeRoom for ALL users who had this room
    await User.updateMany(
      { activeRoom: room._id },
      { $set: { activeRoom: null } }
    );

    // Emit socket event to notify all users in the room that meeting has ended
    if (req.io) {
      req.io.to(req.params.roomId).emit('meeting-ended', {
        message: 'The host has ended the meeting. You will be redirected to dashboard.',
        roomId: req.params.roomId
      });
    }

    res.status(200).json({
      success: true,
      message: 'Meeting ended successfully. All participants have been removed.',
      data: { roomId: room.roomId, status: room.status }
    });
  } catch (error) {
    console.error('End room error:', error);
    res.status(500).json({
      success: false,
      message: `Server error: ${error.message}`
    });
  }
};

export const leaveRoom = async (req, res) => {
  try {
    const room = await Room.findOne({ roomId: req.params.roomId });

    if (!room) {
      return res.status(404).json({
        success: false,
        message: 'Room not found'
      });
    }

    // Remove user from participants
    room.participants = room.participants.filter(
      id => id.toString() !== req.user._id.toString()
    );

    // If host leaves → end the room completely
    if (room.host.toString() === req.user._id.toString()) {
      room.status = 'ended';
      room.participants = []; // force remove everyone
    }

    await room.save();

    // Force clear activeRoom for this user
    await User.findByIdAndUpdate(req.user._id, {
      $set: { activeRoom: null }
    });

    res.json({
      success: true,
      message: 'Left room successfully'
    });
  } catch (error) {
    console.error('Leave room error:', error);
    res.status(500).json({
      success: false,
      message: `Server error: ${error.message}`
    });
  }
};

export const switchActiveProblem = async (req, res) => {
  try {
    const { index } = req.body;

    const room = await Room.findOne({ roomId: req.params.roomId });

    if (!room) {
      return res.status(404).json({ success: false, message: 'Room not found' });
    }

    if (room.host.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Only the host can switch problems'
      });
    }

    if (index < 0 || index >= room.problems.length) {
      return res.status(400).json({ success: false, message: 'Invalid problem index' });
    }

    // Update previous problem status
    const currentIdx = room.activeProblemIndex;
    room.problems[currentIdx].status = 'completed';

    // Set new active problem
    room.activeProblemIndex = index;
    room.problems[index].status = 'active';

    await room.save();

    res.json({
      success: true,
      message: 'Active problem switched successfully',
      data: { activeProblemIndex: index }
    });
  } catch (error) {
    console.error('Switch problem error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// FIX: persist accepted status per-user per-problem in the DB
export const markProblemAccepted = async (req, res) => {
  try {
    const { problemId } = req.body;
    const room = await Room.findOne({ roomId: req.params.roomId });

    if (!room) {
      return res.status(404).json({ success: false, message: 'Room not found' });
    }

    const entry = room.problems.find(
      (p) => p.problem.toString() === problemId
    );

    if (!entry) {
      return res.status(404).json({ success: false, message: 'Problem not in room' });
    }

    // Idempotent — only add if not already there
    const alreadyAccepted = entry.acceptedBy.some(
      (uid) => uid.toString() === req.user._id.toString()
    );

    if (!alreadyAccepted) {
      entry.acceptedBy.push(req.user._id);
      await room.save();
    }

    res.json({ success: true });
  } catch (error) {
    console.error('markProblemAccepted error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};