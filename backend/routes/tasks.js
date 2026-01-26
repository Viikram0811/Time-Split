import express from 'express';
import { authenticate } from '../middleware/auth.js';
import Task from '../models/Task.js';
import StudyPlan from '../models/StudyPlan.js';
import { redistributeTasks } from '../utils/scheduler.js';

const router = express.Router();

// All routes require authentication
router.use(authenticate);

// Get all tasks for user
router.get('/', async (req, res) => {
  try {
    const { status, date, studyPlanId } = req.query;
    const query = { userId: req.user._id };

    if (status) query.status = status;
    if (date) {
      const startOfDay = new Date(date);
      startOfDay.setHours(0, 0, 0, 0);
      const endOfDay = new Date(date);
      endOfDay.setHours(23, 59, 59, 999);
      query.scheduledDate = { $gte: startOfDay, $lte: endOfDay };
    }
    if (studyPlanId) query.studyPlanId = studyPlanId;

    const tasks = await Task.find(query)
      .populate('studyPlanId', 'title')
      .sort({ scheduledDate: 1, scheduledTime: 1 });

    res.json(tasks);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get single task
router.get('/:id', async (req, res) => {
  try {
    const task = await Task.findOne({
      _id: req.params.id,
      userId: req.user._id,
    }).populate('studyPlanId', 'title');

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    res.json(task);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Update task status
router.patch('/:id/status', async (req, res) => {
  try {
    const { status } = req.body;
    const task = await Task.findOne({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    task.status = status;
    if (status === 'completed') {
      task.completedAt = new Date();
    }

    await task.save();

    // Update study plan completion count
    if (status === 'completed') {
      const studyPlan = await StudyPlan.findById(task.studyPlanId);
      if (studyPlan) {
        studyPlan.completedTasks = await Task.countDocuments({
          studyPlanId: studyPlan._id,
          status: 'completed',
        });
        await studyPlan.save();
      }
    }

    res.json(task);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Update task
router.put('/:id', async (req, res) => {
  try {
    const task = await Task.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      req.body,
      { new: true, runValidators: true }
    );

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    res.json(task);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Auto-reschedule missed tasks
router.post('/reschedule-missed', async (req, res) => {
  try {
    const { studyPlanId } = req.body;

    // Find missed tasks
    const missedTasks = await Task.find({
      userId: req.user._id,
      studyPlanId: studyPlanId || { $exists: true },
      status: 'missed',
    }).sort({ scheduledDate: 1 });

    if (missedTasks.length === 0) {
      return res.json({ message: 'No missed tasks to reschedule' });
    }

    // Get study plan to get end date and daily hours
    const studyPlan = await StudyPlan.findOne({
      _id: studyPlanId || missedTasks[0].studyPlanId,
      userId: req.user._id,
    });

    if (!studyPlan) {
      return res.status(404).json({ message: 'Study plan not found' });
    }

    // Get remaining days from today to end date
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const endDate = new Date(studyPlan.endDate);
    endDate.setHours(23, 59, 59, 999);

    const remainingDays = [];
    const current = new Date(today);
    while (current <= endDate) {
      const dayOfWeek = current.getDay();
      if (dayOfWeek !== 0 && dayOfWeek !== 6) {
        remainingDays.push(new Date(current));
      }
      current.setDate(current.getDate() + 1);
    }

    // Redistribute tasks
    const redistributed = redistributeTasks(
      missedTasks,
      remainingDays,
      studyPlan.dailyStudyHours
    );

    // Update tasks
    const updates = [];
    for (let i = 0; i < missedTasks.length && i < redistributed.length; i++) {
      const task = missedTasks[i];
      const newSchedule = redistributed[i];

      task.scheduledDate = newSchedule.scheduledDate;
      task.scheduledTime = newSchedule.scheduledTime;
      task.status = 'rescheduled';
      task.isRescheduled = true;
      task.originalDate = task.originalDate || task.scheduledDate;

      updates.push(task.save());
    }

    await Promise.all(updates);

    res.json({
      message: `Rescheduled ${updates.length} tasks`,
      rescheduled: updates.length,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Mark task as missed
router.post('/:id/miss', async (req, res) => {
  try {
    const task = await Task.findOne({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    task.status = 'missed';
    await task.save();

    res.json(task);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Delete task
router.delete('/:id', async (req, res) => {
  try {
    const task = await Task.findOneAndDelete({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    res.json({ message: 'Task deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
