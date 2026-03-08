import Problem from '../models/Problem.js';
import User from '../models/User.js';

// GET /api/problems/practice - Get all practice problems (admin created)
export const getPracticeProblems = async (req, res) => {
  try {
    const problems = await Problem.find({ isAdminProblem: true })
      .sort({ difficulty: 1, createdAt: -1 })
      .select('-testCases'); // Exclude test cases from response

    res.status(200).json(problems);
  } catch (error) {
    console.error('Get practice problems error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// GET /api/problems/my
export const getMyProblems = async (req, res) => {
  try {
    const problems = await Problem.find({ createdBy: req.user.id })
      .sort({ createdAt: -1 })
      .select('title description difficulty tags examples constraints createdAt');

    res.status(200).json(problems);
  } catch (error) {
    console.error('Get my problems error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// POST /api/problems
export const createProblem = async (req, res) => {
  try {
    const {
      title,
      description,
      difficulty,
      examples,
      constraints,
      tags,
      testCases,
      isAdminProblem,
      starterCode
    } = req.body;

    // Basic validation
    if (!title || !description || !difficulty) {
      return res.status(400).json({ error: 'Title, description and difficulty are required' });
    }

    // Get user to check role
    const user = await User.findById(req.user.id);
    
    // Only allow admin users to create admin problems
    // For regular users, always set isAdminProblem to false
    let isAdminProblemFlag = false;
    if (isAdminProblem === true) {
      if (user.role !== 'admin') {
        return res.status(403).json({ error: 'Only admins can create practice problems' });
      }
      isAdminProblemFlag = true;
    }

    const problem = new Problem({
      title,
      description,
      difficulty,
      examples: examples || [],
      constraints: constraints || '',
      tags: tags || [],
      createdBy: req.user.id,
      testCases: isAdminProblemFlag && testCases ? testCases : [],
      isAdminProblem: isAdminProblemFlag,
      starterCode: starterCode || {}
    });

    await problem.save();

    res.status(201).json({ success: true, data: problem });
  } catch (error) {
    console.error('Create problem error:', error);
    res.status(500).json({ error: error.message || 'Server error' });
  }
};

// DELETE /api/problems/:id
export const deleteProblem = async (req, res) => {
  try {
    const problem = await Problem.findById(req.params.id);

    if (!problem) {
      return res.status(404).json({ error: 'Problem not found' });
    }

    // Get user to check role
    const user = await User.findById(req.user.id);

    // If it's an admin problem, only admin can delete
    if (problem.isAdminProblem && user.role !== 'admin') {
      return res.status(403).json({ error: 'Only admins can delete practice problems' });
    }

    // Only allow deletion by the creator (for non-admin problems)
    if (!problem.isAdminProblem && problem.createdBy.toString() !== req.user.id) {
      return res.status(403).json({ error: 'You are not authorized to delete this problem' });
    }

    await Problem.findByIdAndDelete(req.params.id);

    res.status(200).json({ message: 'Problem deleted successfully' });
  } catch (error) {
    console.error('Delete problem error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// GET /api/problems/:id
export const getProblemById = async (req, res) => {
  try {
    const problem = await Problem.findById(req.params.id);

    if (!problem) {
      return res.status(404).json({ error: 'Problem not found' });
    }

    // Optional: you can allow public view or restrict to creator only
    // if (problem.createdBy.toString() !== req.user.id) {
    //   return res.status(403).json({ error: 'Not authorized' });
    // }

    res.status(200).json(problem);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
};

// PUT /api/problems/:id (update)
export const updateProblem = async (req, res) => {
  try {
    const problem = await Problem.findById(req.params.id);

    if (!problem) {
      return res.status(404).json({ error: 'Problem not found' });
    }

    // Get user to check role
    const user = await User.findById(req.user.id);

    // If it's an admin problem, only admin can update
    if (problem.isAdminProblem && user.role !== 'admin') {
      return res.status(403).json({ error: 'Only admins can update practice problems' });
    }

    // Only allow update by the creator (for non-admin problems)
    if (!problem.isAdminProblem && problem.createdBy.toString() !== req.user.id) {
      return res.status(403).json({ error: 'You are not authorized to update this problem' });
    }

    // Prevent changing isAdminProblem flag
    if (req.body.isAdminProblem !== undefined) {
      delete req.body.isAdminProblem;
    }

    const updatedProblem = await Problem.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true, runValidators: true }
    );

    res.status(200).json({ success: true, data: updatedProblem });
  } catch (error) {
    console.error('Update problem error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};