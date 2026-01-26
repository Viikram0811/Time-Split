import express from 'express';
import { body, validationResult } from 'express-validator';
import { authenticate } from '../middleware/auth.js';
import StudyPlan from '../models/StudyPlan.js';
import Task from '../models/Task.js';
import { calculateOptimalSchedule } from '../utils/scheduler.js';

const router = express.Router();

// All routes require authentication
router.use(authenticate);

// Create a new study plan
router.post(
  '/',
  [
    body('title').notEmpty().withMessage('Title is required'),
    body('subjects').isArray().withMessage('Subjects must be an array'),
    body('startDate').isISO8601().withMessage('Valid start date is required'),
    body('endDate').isISO8601().withMessage('Valid end date is required'),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const { title, subjects, startDate, endDate, dailyStudyHours } = req.body;

      // Create study plan
      const studyPlan = new StudyPlan({
        userId: req.user._id,
        title,
        subjects,
        startDate,
        endDate,
        dailyStudyHours: dailyStudyHours || req.user.dailyStudyHours || 4,
      });

      await studyPlan.save();

      // Generate tasks using scheduler
      const scheduledTasks = calculateOptimalSchedule(
        subjects,
        startDate,
        endDate,
        studyPlan.dailyStudyHours
      );

      // Create tasks
      const tasks = scheduledTasks.map((task) => ({
        studyPlanId: studyPlan._id,
        userId: req.user._id,
        title: `${task.subject} - ${task.topic}`,
        subject: task.subject,
        topic: task.topic,
        scheduledDate: task.scheduledDate,
        scheduledTime: task.scheduledTime,
        duration: task.duration || 60,
        priority: task.priority,
        status: 'pending',
      }));

      await Task.insertMany(tasks);

      // Update task count
      studyPlan.totalTasks = tasks.length;
      await studyPlan.save();

      res.status(201).json({
        studyPlan,
        message: 'Study plan created successfully',
      });
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  }
);

// Get all study plans for user
router.get('/', async (req, res) => {
  try {
    const studyPlans = await StudyPlan.find({ userId: req.user._id })
      .sort({ createdAt: -1 });

    res.json(studyPlans);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get single study plan
router.get('/:id', async (req, res) => {
  try {
    const studyPlan = await StudyPlan.findOne({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!studyPlan) {
      return res.status(404).json({ message: 'Study plan not found' });
    }

    res.json(studyPlan);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Update study plan
router.put('/:id', async (req, res) => {
  try {
    const studyPlan = await StudyPlan.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      req.body,
      { new: true, runValidators: true }
    );

    if (!studyPlan) {
      return res.status(404).json({ message: 'Study plan not found' });
    }

    res.json(studyPlan);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Delete study plan
router.delete('/:id', async (req, res) => {
  try {
    const studyPlan = await StudyPlan.findOneAndDelete({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!studyPlan) {
      return res.status(404).json({ message: 'Study plan not found' });
    }

    // Delete associated tasks
    await Task.deleteMany({ studyPlanId: studyPlan._id });

    res.json({ message: 'Study plan deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
