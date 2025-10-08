// 

// backend/controllers/testController.js
import TestResult from '../models/TestResult.js';

// Save test result
export const saveResult = async (req, res) => {
  try {
    const { wpm, accuracy, time, errors, difficulty } = req.body;
    const userId = req.user.id;

    const testResult = new TestResult({
      userId,
      wpm,
      accuracy,
      time,
      errors,
      difficulty: difficulty || 'medium'
    });

    await testResult.save();
    res.status(201).json({ message: 'Test result saved successfully', testResult });
  } catch (error) {
    console.error('Save result error:', error);
    res.status(500).json({ error: 'Failed to save test result' });
  }
};

// Get user statistics
export const getStats = async (req, res) => {
  try {
    const userId = req.user.id;
    const { timeRange = '7days' } = req.query;

    // Calculate date range
    const now = new Date();
    let startDate = new Date();
    
    switch (timeRange) {
      case '7days':
        startDate.setDate(now.getDate() - 7);
        break;
      case '30days':
        startDate.setDate(now.getDate() - 30);
        break;
      case '90days':
        startDate.setDate(now.getDate() - 90);
        break;
      case 'all':
        startDate = new Date(0); // Beginning of time
        break;
      default:
        startDate.setDate(now.getDate() - 7);
    }

    // Get filtered results
    const results = await TestResult.find({
      userId,
      createdAt: { $gte: startDate }
    }).sort({ createdAt: -1 });

    if (results.length === 0) {
      return res.json({
        totalTests: 0,
        avgWpm: 0,
        avgAccuracy: 0,
        bestWpm: 0,
        totalTime: 0
      });
    }

    // Calculate statistics
    const totalTests = results.length;
    const avgWpm = results.reduce((sum, test) => sum + test.wpm, 0) / totalTests;
    const avgAccuracy = results.reduce((sum, test) => sum + test.accuracy, 0) / totalTests;
    const bestWpm = Math.max(...results.map(test => test.wpm));
    const totalTime = results.reduce((sum, test) => sum + test.time, 0);

    res.json({
      totalTests,
      avgWpm: Math.round(avgWpm * 100) / 100,
      avgAccuracy: Math.round(avgAccuracy * 100) / 100,
      bestWpm,
      totalTime: Math.round(totalTime)
    });
  } catch (error) {
    console.error('Get stats error:', error);
    res.status(500).json({ error: 'Failed to get statistics' });
  }
};

// Get chart data for progress visualization
export const getChartData = async (req, res) => {
  try {
    const userId = req.user.id;
    const { timeRange = '7days' } = req.query;

    // Calculate date range
    const now = new Date();
    let startDate = new Date();
    
    switch (timeRange) {
      case '7days':
        startDate.setDate(now.getDate() - 7);
        break;
      case '30days':
        startDate.setDate(now.getDate() - 30);
        break;
      case '90days':
        startDate.setDate(now.getDate() - 90);
        break;
      case 'all':
        startDate = new Date(0);
        break;
      default:
        startDate.setDate(now.getDate() - 7);
    }

    // Get results grouped by date
    const results = await TestResult.aggregate([
      {
        $match: {
          userId: req.user._id,
          createdAt: { $gte: startDate }
        }
      },
      {
        $group: {
          _id: {
            $dateToString: {
              format: "%Y-%m-%d",
              date: "$createdAt"
            }
          },
          avgWpm: { $avg: "$wpm" },
          avgAccuracy: { $avg: "$accuracy" },
          testCount: { $sum: 1 }
        }
      },
      {
        $sort: { "_id": 1 }
      }
    ]);

    // Format data for chart
    const chartData = results.map(result => ({
      date: result._id,
      wpm: Math.round(result.avgWpm),
      accuracy: Math.round(result.avgAccuracy),
      testCount: result.testCount
    }));

    res.json(chartData);
  } catch (error) {
    console.error('Get chart data error:', error);
    res.status(500).json({ error: 'Failed to get chart data' });
  }
};

// Get recent test results
export const getRecentTests = async (req, res) => {
  try {
    const userId = req.user.id;
    const { limit = 10 } = req.query;

    const recentTests = await TestResult.find({ userId })
      .sort({ createdAt: -1 })
      .limit(parseInt(limit));

    res.json(recentTests);
  } catch (error) {
    console.error('Get recent tests error:', error);
    res.status(500).json({ error: 'Failed to get recent tests' });
  }
};

// Get leaderboard
export const getLeaderboard = async (req, res) => {
  try {
    const { timeRange = '7days', limit = 10 } = req.query;

    // Calculate date range
    const now = new Date();
    let startDate = new Date();
    
    switch (timeRange) {
      case '7days':
        startDate.setDate(now.getDate() - 7);
        break;
      case '30days':
        startDate.setDate(now.getDate() - 30);
        break;
      case 'all':
        startDate = new Date(0);
        break;
      default:
        startDate.setDate(now.getDate() - 7);
    }

    // Get top performers
    const leaderboard = await TestResult.aggregate([
      {
        $match: {
          createdAt: { $gte: startDate }
        }
      },
      {
        $lookup: {
          from: 'users',
          localField: 'userId',
          foreignField: '_id',
          as: 'user'
        }
      },
      {
        $unwind: '$user'
      },
      {
        $group: {
          _id: '$userId',
          username: { $first: '$user.username' },
          bestWpm: { $max: '$wpm' },
          avgWpm: { $avg: '$wpm' },
          avgAccuracy: { $avg: '$accuracy' },
          testCount: { $sum: 1 }
        }
      },
      {
        $sort: { bestWpm: -1 }
      },
      {
        $limit: parseInt(limit)
      }
    ]);

    const formattedLeaderboard = leaderboard.map((entry, index) => ({
      rank: index + 1,
      username: entry.username,
      bestWpm: entry.bestWpm,
      avgWpm: Math.round(entry.avgWpm),
      avgAccuracy: Math.round(entry.avgAccuracy),
      testCount: entry.testCount
    }));

    res.json(formattedLeaderboard);
  } catch (error) {
    console.error('Get leaderboard error:', error);
    res.status(500).json({ error: 'Failed to get leaderboard' });
  }
};