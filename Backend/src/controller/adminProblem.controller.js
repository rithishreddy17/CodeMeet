import AdminProblem from '../models/AdminProblem.js';
import User from '../models/User.js';

// GET /api/admin-problems - Get all admin practice problems
export const getAdminProblems = async (req, res) => {
  try {
    const problems = await AdminProblem.find()
      .sort({ difficulty: 1, createdAt: -1 })
      .select('-testCases'); // Exclude test cases from response

    res.status(200).json(problems);
  } catch (error) {
    console.error('Get admin problems error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// GET /api/admin-problems/:id - Get single admin problem
export const getAdminProblemById = async (req, res) => {
  try {
    const problem = await AdminProblem.findById(req.params.id);

    if (!problem) {
      return res.status(404).json({ error: 'Problem not found' });
    }

    res.status(200).json(problem);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
};

// POST /api/admin-problems - Create admin problem
export const createAdminProblem = async (req, res) => {
  try {
    const {
      title,
      description,
      difficulty,
      tags,
      testCases,
      starterCode
    } = req.body;

    // Basic validation
    if (!title || !description || !difficulty) {
      return res.status(400).json({ error: 'Title, description and difficulty are required' });
    }

    // Get user to check role
    const user = await User.findById(req.user.id);
    
    // Only admins can create practice problems
    if (user.role !== 'admin') {
      return res.status(403).json({ error: 'Only admins can create practice problems' });
    }

    const problem = new AdminProblem({
      title,
      description,
      difficulty,
      tags: tags || [],
      createdBy: req.user.id,
      testCases: testCases || [],
      starterCode: starterCode || {}
    });

    await problem.save();

    res.status(201).json(problem);
  } catch (error) {
    console.error('Create admin problem error:', error);
    res.status(500).json({ error: error.message || 'Server error' });
  }
};

// PUT /api/admin-problems/:id - Update admin problem
export const updateAdminProblem = async (req, res) => {
  try {
    const problem = await AdminProblem.findById(req.params.id);

    if (!problem) {
      return res.status(404).json({ error: 'Problem not found' });
    }

    // Get user to check role
    const user = await User.findById(req.user.id);

    // Only admin can update
    if (user.role !== 'admin') {
      return res.status(403).json({ error: 'Only admins can update practice problems' });
    }

    const updatedProblem = await AdminProblem.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true, runValidators: true }
    );

    res.status(200).json(updatedProblem);
  } catch (error) {
    console.error('Update admin problem error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

// DELETE /api/admin-problems/:id - Delete admin problem
export const deleteAdminProblem = async (req, res) => {
  try {
    const problem = await AdminProblem.findById(req.params.id);

    if (!problem) {
      return res.status(404).json({ error: 'Problem not found' });
    }

    // Get user to check role
    const user = await User.findById(req.user.id);

    // Only admin can delete
    if (user.role !== 'admin') {
      return res.status(403).json({ error: 'Only admins can delete practice problems' });
    }

    await AdminProblem.findByIdAndDelete(req.params.id);

    res.status(200).json({ message: 'Problem deleted successfully' });
  } catch (error) {
    console.error('Delete admin problem error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};
