import express from 'express';
import { authenticate } from '../middleware/auth.js';
import PerformanceLog from '../models/PerformanceLog.js';
import Task from '../models/Task.js';

const router = express.Router();

// All routes require authentication
router.use(authenticate);

// Log performance data
router.post('/log', async (req, res) => {
  try {
    const { date, studyTime, stressLevel, energyLevel, mood } = req.body;

    // Get task stats for the day
    const dayStart = new Date(date || new Date());
    dayStart.setHours(0, 0, 0, 0);
    const dayEnd = new Date(dayStart);
    dayEnd.setHours(23, 59, 59, 999);

    const tasksCompleted = await Task.countDocuments({
      userId: req.user._id,
      status: 'completed',
      completedAt: { $gte: dayStart, $lte: dayEnd },
    });

    const tasksMissed = await Task.countDocuments({
      userId: req.user._id,
      status: 'missed',
      scheduledDate: { $gte: dayStart, $lte: dayEnd },
    });

    // Calculate consistency streak
    const recentLogs = await PerformanceLog.find({
      userId: req.user._id,
    })
      .sort({ date: -1 })
      .limit(30);

    let streak = 0;
    let checkDate = new Date(dayStart);
    for (let i = 0; i < recentLogs.length; i++) {
      const logDate = new Date(recentLogs[i].date);
      logDate.setHours(0, 0, 0, 0);
      
      if (logDate.getTime() === checkDate.getTime() && recentLogs[i].tasksCompleted > 0) {
        streak++;
        checkDate.setDate(checkDate.getDate() - 1);
      } else {
        break;
      }
    }

    const performanceLog = new PerformanceLog({
      userId: req.user._id,
      date: dayStart,
      studyTime: studyTime || 0,
      tasksCompleted,
      tasksMissed,
      consistencyStreak: streak,
      stressLevel,
      energyLevel,
      mood,
    });

    await performanceLog.save();

    // Update user's current stress and energy levels
    if (stressLevel) req.user.stressLevel = stressLevel;
    if (energyLevel) req.user.energyLevel = energyLevel;
    await req.user.save();

    res.status(201).json(performanceLog);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get performance stats
router.get('/stats', async (req, res) => {
  try {
    const { days = 30 } = req.query;
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - parseInt(days));

    const logs = await PerformanceLog.find({
      userId: req.user._id,
      date: { $gte: startDate },
    }).sort({ date: 1 });

    // Calculate statistics
    const totalStudyTime = logs.reduce((sum, log) => sum + (log.studyTime || 0), 0);
    const totalTasksCompleted = logs.reduce((sum, log) => sum + (log.tasksCompleted || 0), 0);
    const totalTasksMissed = logs.reduce((sum, log) => sum + (log.tasksMissed || 0), 0);
    const avgStressLevel = logs.length > 0
      ? logs.reduce((sum, log) => sum + (log.stressLevel || 0), 0) / logs.length
      : 0;
    const currentStreak = logs.length > 0 ? logs[logs.length - 1].consistencyStreak : 0;

    // Get task completion by subject
    const tasks = await Task.find({
      userId: req.user._id,
      status: 'completed',
      completedAt: { $gte: startDate },
    });

    const subjectStats = {};
    tasks.forEach((task) => {
      if (!subjectStats[task.subject]) {
        subjectStats[task.subject] = { completed: 0, total: 0 };
      }
      subjectStats[task.subject].completed++;
    });

    // Get total tasks by subject
    const allTasks = await Task.find({
      userId: req.user._id,
      scheduledDate: { $gte: startDate },
    });

    allTasks.forEach((task) => {
      if (!subjectStats[task.subject]) {
        subjectStats[task.subject] = { completed: 0, total: 0 };
      }
      subjectStats[task.subject].total++;
    });

    res.json({
      period: `${days} days`,
      totalStudyTime,
      totalTasksCompleted,
      totalTasksMissed,
      completionRate: totalTasksCompleted + totalTasksMissed > 0
        ? (totalTasksCompleted / (totalTasksCompleted + totalTasksMissed)) * 100
        : 0,
      avgStressLevel: Math.round(avgStressLevel * 10) / 10,
      currentStreak,
      subjectStats,
      dailyLogs: logs,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get performance log for specific date
router.get('/log/:date', async (req, res) => {
  try {
    const date = new Date(req.params.date);
    date.setHours(0, 0, 0, 0);

    const log = await PerformanceLog.findOne({
      userId: req.user._id,
      date,
    });

    if (!log) {
      return res.status(404).json({ message: 'Log not found for this date' });
    }

    res.json(log);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
