import mongoose from 'mongoose';

const performanceLogSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  taskId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Task',
  },
  date: {
    type: Date,
    required: true,
    default: Date.now,
  },
  studyTime: {
    type: Number, // in minutes
    default: 0,
  },
  tasksCompleted: {
    type: Number,
    default: 0,
  },
  tasksMissed: {
    type: Number,
    default: 0,
  },
  consistencyStreak: {
    type: Number,
    default: 0,
  },
  stressLevel: {
    type: Number,
    min: 1,
    max: 5,
  },
  energyLevel: {
    type: Number,
    min: 1,
    max: 5,
  },
  mood: {
    type: Number,
    min: 1,
    max: 5,
  },
}, {
  timestamps: true,
});

export default mongoose.model('PerformanceLog', performanceLogSchema);
