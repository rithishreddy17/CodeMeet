import Problem from '../models/Problem.js';

// GET /api/problems/my
export const getMyProblems = async (req, res) => {
  try {
    const problems = await Problem.find({ createdBy: req.user.id })
      .sort({ createdAt: -1 })
      .select('title description difficulty tags examples constraints createdAt');

    res.status(200).json({
      success: true,
      count: problems.length,
      data: problems
    });
  } catch (error) {
    console.error('Get my problems error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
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
      tags
    } = req.body;

    // Basic validation
    if (!title || !description || !difficulty) {
      return res.status(400).json({
        success: false,
        message: 'Title, description and difficulty are required'
      });
    }

    const problem = new Problem({
      title,
      description,
      difficulty,
      examples: examples || [],
      constraints: constraints || '',
      tags: tags || [],
      createdBy: req.user.id
    });

    await problem.save();

    res.status(201).json({
      success: true,
      message: 'Problem created successfully',
      data: problem
    });
  } catch (error) {
    console.error('Create problem error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// DELETE /api/problems/:id
export const deleteProblem = async (req, res) => {
  try {
    const problem = await Problem.findById(req.params.id);

    if (!problem) {
      return res.status(404).json({
        success: false,
        message: 'Problem not found'
      });
    }

    // Only allow deletion by the creator
    if (problem.createdBy.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to delete this problem'
      });
    }

    await Problem.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Problem deleted successfully'
    });
  } catch (error) {
    console.error('Delete problem error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// GET /api/problems/:id
export const getProblemById = async (req, res) => {
  try {
    const problem = await Problem.findById(req.params.id);

    if (!problem) {
      return res.status(404).json({
        success: false,
        message: 'Problem not found'
      });
    }

    // Optional: you can allow public view or restrict to creator only
    // if (problem.createdBy.toString() !== req.user.id) {
    //   return res.status(403).json({ success: false, message: 'Not authorized' });
    // }

    res.status(200).json({
      success: true,
      data: problem
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// PUT /api/problems/:id (update)
export const updateProblem = async (req, res) => {
  try {
    const problem = await Problem.findById(req.params.id);

    if (!problem) {
      return res.status(404).json({
        success: false,
        message: 'Problem not found'
      });
    }

    if (problem.createdBy.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to update this problem'
      });
    }

    const updatedProblem = await Problem.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true, runValidators: true }
    );

    res.status(200).json({
      success: true,
      message: 'Problem updated successfully',
      data: updatedProblem
    });
  } catch (error) {
    console.error('Update problem error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};