import User from '../models/User.js';
import Problem from '../models/Problem.js';
import AdminProblem from '../models/AdminProblem.js';
import PracticeProblemSubmission from '../models/PracticeProblemSubmission.js';
import Submission from '../models/Submission.js';
import Room from '../models/Room.js';
import Session from '../models/sessionModel.js';

// GET /api/stats/user - Get current user's statistics
export const getUserStats = async (req, res) => {
  try {
    const userId = req.user.id;

    // Count problems created by user
    const problemsCreated = await Problem.countDocuments({
      createdBy: userId,
      isAdminProblem: false
    });

    // Count practice problems solved (AC status)
    const practiceSolved = await PracticeProblemSubmission.countDocuments({
      userId,
      status: 'AC'
    });

    // Count total practice problems available
    const totalPracticeProblems = await AdminProblem.countDocuments({});

    // Count sessions created (where user is host)
    const sessionsCreated = await Room.countDocuments({
      host: userId
    });

    // Count sessions joined (where user is in participants, excluding those they hosted)
    const sessionsJoined = await Room.countDocuments({
      participants: userId,
      host: { $ne: userId }
    });

    // Get user's rank based on problems solved
    const allUsers = await PracticeProblemSubmission.aggregate([
      { $match: { status: 'AC' } },
      { $group: { _id: '$userId', solved: { $addToSet: '$problemId' } } },
      { $project: { userId: '$_id', count: { $size: '$solved' } } },
      { $sort: { count: -1 } }
    ]);

    const userRankIndex = allUsers.findIndex(u => u.userId.toString() === userId);
    const rank = userRankIndex >= 0 ? userRankIndex + 1 : null;

    res.json({
      success: true,
      stats: {
        practiceSolved,
        totalPracticeProblems,
        problemsCreated,
        sessionsCreated,
        sessionsJoined,
        rank
      }
    });
  } catch (error) {
    console.error('Get user stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch user statistics'
    });
  }
};

// GET /api/stats/admin/users - Get all users with their stats (admin only)
export const getAdminUserStats = async (req, res) => {
  try {
    // Verify admin role
    const adminUser = await User.findById(req.user.id);
    if (adminUser.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Access denied. Admin only.'
      });
    }

    // Get all users (excluding admin users)
    const users = await User.find({ role: { $ne: 'admin' } }).select('username name email');

    // Get problems solved per user
    const solvedCounts = await PracticeProblemSubmission.aggregate([
      { $match: { status: 'AC' } },
      { $group: { _id: '$userId', solved: { $addToSet: '$problemId' } } },
      { $project: { userId: '$_id', count: { $size: '$solved' } } }
    ]);

    // Get problems created per user
    const createdCounts = await Problem.aggregate([
      { $match: { isAdminProblem: false } },
      { $group: { _id: '$createdBy', count: { $sum: 1 } } }
    ]);

    // Map to user objects
    const usersWithStats = users.map(user => {
      const solved = solvedCounts.find(s => s.userId.toString() === user._id.toString());
      const created = createdCounts.find(c => c._id.toString() === user._id.toString());

      return {
        id: user._id,
        username: user.username,
        name: user.name,
        email: user.email,
        problemsSolved: solved ? solved.count : 0,
        problemsCreated: created ? created.count : 0
      };
    });

    // Sort by problems solved (descending)
    usersWithStats.sort((a, b) => b.problemsSolved - a.problemsSolved);

    // Add ranks
    usersWithStats.forEach((user, index) => {
      user.rank = index + 1;
    });

    res.json({
      success: true,
      users: usersWithStats
    });
  } catch (error) {
    console.error('Get admin user stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch admin statistics'
    });
  }
};

// GET /api/stats/leaderboard - Get top users by problems solved
export const getLeaderboard = async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 50;

    // Get problems solved per user
    const solvedCounts = await PracticeProblemSubmission.aggregate([
      { $match: { status: 'AC' } },
      { $group: { _id: '$userId', solved: { $addToSet: '$problemId' } } },
      { $project: { userId: '$_id', count: { $size: '$solved' } } },
      { $sort: { count: -1 } },
      { $limit: limit }
    ]);

    // Get user details (excluding admin users)
    const userIds = solvedCounts.map(s => s.userId);
    const users = await User.find({ _id: { $in: userIds }, role: { $ne: 'admin' } }).select('username name avatar');

    // Map to leaderboard format
    const leaderboard = solvedCounts.map((item, index) => {
      const user = users.find(u => u._id.toString() === item.userId.toString());
      return {
        rank: index + 1,
        username: user ? user.username : 'Unknown',
        name: user ? user.name : 'Unknown',
        avatar: user ? user.avatar : '',
        problemsSolved: item.count
      };
    });

    res.json({
      success: true,
      leaderboard
    });
  } catch (error) {
    console.error('Get leaderboard error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch leaderboard'
    });
  }
};

// GET /api/stats/admin/dashboard - Get complete admin dashboard data
export const getAdminDashboardStats = async (req, res) => {
  try {
    // Verify admin role
    const adminUser = await User.findById(req.user.id);
    if (adminUser.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Access denied. Admin only.'
      });
    }

    // Get total counts (excluding admin users)
    const totalUsers = await User.countDocuments({ role: { $ne: 'admin' } });
    const totalProblems = await AdminProblem.countDocuments({});
    const totalSubmissions = await PracticeProblemSubmission.countDocuments({});
    const acceptedSubmissions = await PracticeProblemSubmission.countDocuments({ status: 'AC' });
    const totalRooms = await Room.countDocuments({});

    // Get problem difficulty breakdown
    const difficultyBreakdown = await AdminProblem.aggregate([
      { $group: { _id: '$difficulty', count: { $sum: 1 } } }
    ]);

    const easyCount = difficultyBreakdown.find(d => d._id === 'Easy')?.count || 0;
    const mediumCount = difficultyBreakdown.find(d => d._id === 'Medium')?.count || 0;
    const hardCount = difficultyBreakdown.find(d => d._id === 'Hard')?.count || 0;

    // Get recent submissions (last 10) - using new Submission model to include all statuses
    const recentSubmissions = await Submission.find({})
      .sort({ createdAt: -1 })
      .limit(10)
      .populate('userId', 'username')
      .populate('problemId', 'title difficulty')
      .select('userId problemId status createdAt');

    // Get most solved problems
    const mostSolvedProblems = await PracticeProblemSubmission.aggregate([
      { $match: { status: 'AC' } },
      { $group: { _id: '$problemId', solvedCount: { $sum: 1 } } },
      { $sort: { solvedCount: -1 } },
      { $limit: 5 }
    ]);

    // Populate problem details
    const problemIds = mostSolvedProblems.map(p => p._id);
    const problemDetails = await AdminProblem.find({ _id: { $in: problemIds } }).select('title difficulty');
    
    const popularProblems = mostSolvedProblems.map(item => {
      const problem = problemDetails.find(p => p._id.toString() === item._id.toString());
      return {
        title: problem ? problem.title : 'Unknown',
        difficulty: problem ? problem.difficulty : 'Unknown',
        solvedCount: item.solvedCount
      };
    });

    // Get all users with stats (excluding admin users)
    const users = await User.find({ role: { $ne: 'admin' } }).select('username name email');
    
    const solvedCounts = await PracticeProblemSubmission.aggregate([
      { $match: { status: 'AC' } },
      { $group: { _id: '$userId', solved: { $addToSet: '$problemId' } } },
      { $project: { userId: '$_id', count: { $size: '$solved' } } }
    ]);

    const createdCounts = await Problem.aggregate([
      { $match: { isAdminProblem: false } },
      { $group: { _id: '$createdBy', count: { $sum: 1 } } }
    ]);

    const usersWithStats = users.map(user => {
      const solved = solvedCounts.find(s => s.userId.toString() === user._id.toString());
      const created = createdCounts.find(c => c._id?.toString() === user._id.toString());

      return {
        id: user._id,
        username: user.username,
        name: user.name,
        email: user.email,
        problemsSolved: solved ? solved.count : 0,
        problemsCreated: created ? created.count : 0
      };
    });

    usersWithStats.sort((a, b) => b.problemsSolved - a.problemsSolved);
    usersWithStats.forEach((user, index) => {
      user.rank = index + 1;
    });

    res.json({
      success: true,
      stats: {
        totalUsers,
        totalProblems,
        totalSubmissions,
        acceptedSubmissions,
        totalRooms,
        successRate: totalSubmissions > 0 ? ((acceptedSubmissions / totalSubmissions) * 100).toFixed(1) : 0,
        easyProblems: easyCount,
        mediumProblems: mediumCount,
        hardProblems: hardCount
      },
      users: usersWithStats,
      recentSubmissions: recentSubmissions.map(sub => ({
        username: sub.userId?.username || 'Unknown',
        problemTitle: sub.problemId?.title || 'Unknown',
        difficulty: sub.problemId?.difficulty || 'Medium',
        status: sub.status,
        timestamp: sub.createdAt
      })),
      popularProblems
    });
  } catch (error) {
    console.error('Get admin dashboard stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch admin dashboard statistics'
    });
  }
};

// GET /api/stats/user/recent-activity - Get user's recent submissions and rooms
export const getUserRecentActivity = async (req, res) => {
  try {
    const userId = req.user.id;
    const limit = parseInt(req.query.limit) || 5;

    // Get recent submissions (last 5)
    const recentSubmissions = await Submission.find({ userId })
      .sort({ createdAt: -1 })
      .limit(limit)
      .populate('problemId', 'title difficulty')
      .select('problemId status passedTestCases totalTestCases createdAt language');

    // Get recent rooms (created or joined)
    const recentRooms = await Room.find({
      $or: [
        { host: userId },
        { participants: userId }
      ]
    })
      .sort({ createdAt: -1 })
      .limit(limit)
      .populate('host', 'username')
      .populate('problems.problem', 'title')
      .select('roomId name host status createdAt participants problems');

    res.json({
      success: true,
      recentSubmissions: recentSubmissions.map(sub => ({
        id: sub._id,
        problemTitle: sub.problemId?.title || 'Unknown Problem',
        difficulty: sub.problemId?.difficulty || 'Medium',
        status: sub.status,
        passedTestCases: sub.passedTestCases,
        totalTestCases: sub.totalTestCases,
        language: sub.language,
        timestamp: sub.createdAt
      })),
      recentRooms: recentRooms.map(room => ({
        id: room._id,
        roomId: room.roomId,
        name: room.name || `${room.host?.username || 'User'}'s Room`,
        isHost: room.host?._id?.toString() === userId,
        status: room.status,
        problemCount: room.problems?.length || 0,
        participantCount: room.participants?.length || 0,
        timestamp: room.createdAt
      }))
    });
  } catch (error) {
    console.error('Get user recent activity error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch recent activity'
    });
  }
};

// GET /api/stats/user/analytics - Get user's submission analytics
export const getUserAnalytics = async (req, res) => {
  try {
    const userId = req.user.id;

    // Get all user submissions
    const allSubmissions = await Submission.find({ userId });

    if (allSubmissions.length === 0) {
      return res.json({
        success: true,
        analytics: {
          totalSubmissions: 0,
          successRate: 0,
          languageDistribution: {},
          statusBreakdown: {
            AC: 0,
            WA: 0,
            RE: 0,
            TLE: 0,
            CE: 0
          },
          averageAccuracy: 0
        }
      });
    }

    // Calculate success rate
    const acceptedCount = allSubmissions.filter(s => s.status === 'AC').length;
    const successRate = Math.round((acceptedCount / allSubmissions.length) * 100);

    // Language distribution
    const languageDistribution = {};
    allSubmissions.forEach(sub => {
      languageDistribution[sub.language] = (languageDistribution[sub.language] || 0) + 1;
    });

    // Status breakdown
    const statusBreakdown = {
      AC: allSubmissions.filter(s => s.status === 'AC').length,
      WA: allSubmissions.filter(s => s.status === 'WA').length,
      RE: allSubmissions.filter(s => s.status === 'RE').length,
      TLE: allSubmissions.filter(s => s.status === 'TLE').length,
      CE: allSubmissions.filter(s => s.status === 'CE').length
    };

    // Average accuracy (passed test cases / total test cases)
    const totalPassed = allSubmissions.reduce((sum, s) => sum + s.passedTestCases, 0);
    const totalTests = allSubmissions.reduce((sum, s) => sum + s.totalTestCases, 0);
    const averageAccuracy = totalTests > 0 ? Math.round((totalPassed / totalTests) * 100) : 0;

    res.json({
      success: true,
      analytics: {
        totalSubmissions: allSubmissions.length,
        successRate,
        languageDistribution,
        statusBreakdown,
        averageAccuracy
      }
    });
  } catch (error) {
    console.error('Get user analytics error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch analytics'
    });
  }
};

// GET /api/stats/user/streak - Get user's activity streak and calendar data
export const getUserStreak = async (req, res) => {
  try {
    const userId = req.user.id;
    // Fixed timezone for streak/calendar calculations: IST (UTC+05:30)
    const tzOffsetMinutes = -330;

    // Get all user submissions sorted by date
    const submissions = await Submission.find({ userId })
      .sort({ createdAt: 1 })
      .select('createdAt status');

    if (submissions.length === 0) {
      return res.json({
        success: true,
        streak: {
          currentStreak: 0,
          longestStreak: 0,
          totalActiveDays: 0,
          calendar: {}
        }
      });
    }

    // Build date keys in the user's timezone. `getTimezoneOffset` minutes are UTC - local.
    const getDateString = (date) => {
      const utcMs = new Date(date).getTime();
      const localMs = utcMs - tzOffsetMinutes * 60000;
      return new Date(localMs).toISOString().slice(0, 10);
    };

    const shiftDateString = (dateStr, days) => {
      const [year, month, day] = dateStr.split('-').map(Number);
      const d = new Date(Date.UTC(year, month - 1, day));
      d.setUTCDate(d.getUTCDate() + days);
      return d.toISOString().slice(0, 10);
    };

    const diffDays = (a, b) => {
      const [ay, am, ad] = a.split('-').map(Number);
      const [by, bm, bd] = b.split('-').map(Number);
      const aUtc = Date.UTC(ay, am - 1, ad);
      const bUtc = Date.UTC(by, bm - 1, bd);
      return Math.round((bUtc - aUtc) / 86400000);
    };

    // Build calendar data (date -> submission count)
    const calendar = {};
    submissions.forEach(sub => {
      const dateStr = getDateString(sub.createdAt);
      calendar[dateStr] = (calendar[dateStr] || 0) + 1;
    });

    // Get unique active days
    const activeDays = Object.keys(calendar).sort();
    const totalActiveDays = activeDays.length;

    // Calculate current streak
    let currentStreak = 0;
    const today = getDateString(new Date());
    const yesterday = shiftDateString(today, -1);

    // Current streak is valid only if user was active today or yesterday.
    let cursor = calendar[today] ? today : (calendar[yesterday] ? yesterday : null);
    while (cursor && calendar[cursor]) {
      currentStreak++;
      cursor = shiftDateString(cursor, -1);
    }

    // Calculate longest streak
    let longestStreak = 0;
    let tempStreak = 1;

    for (let i = 1; i < activeDays.length; i++) {
      const dayDiff = diffDays(activeDays[i - 1], activeDays[i]);
      
      if (dayDiff === 1) {
        tempStreak++;
      } else {
        longestStreak = Math.max(longestStreak, tempStreak);
        tempStreak = 1;
      }
    }
    longestStreak = Math.max(longestStreak, tempStreak);

    res.json({
      success: true,
      streak: {
        currentStreak,
        longestStreak,
        totalActiveDays,
        calendar,
        timezoneOffsetMinutes: tzOffsetMinutes
      }
    });
  } catch (error) {
    console.error('Get user streak error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch streak data'
    });
  }
};
