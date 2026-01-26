import mongoose from 'mongoose';

const taskSchema = new mongoose.Schema({
  studyPlanId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'StudyPlan',
    required: true,
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  title: {
    type: String,
    required: true,
  },
  subject: {
    type: String,
    required: true,
  },
  topic: {
    type: String,
    required: true,
  },
  scheduledDate: {
    type: Date,
    required: true,
  },
  scheduledTime: {
    type: String,
    required: true,
  },
  duration: {
    type: Number, // in minutes
    required: true,
    default: 60,
  },
  priority: {
    type: String,
    enum: ['high', 'medium', 'low'],
    default: 'medium',
  },
  status: {
    type: String,
    enum: ['pending', 'in-progress', 'completed', 'missed', 'rescheduled'],
    default: 'pending',
  },
  completedAt: {
    type: Date,
  },
  notes: {
    type: String,
  },
  difficulty: {
    type: String,
    enum: ['easy', 'medium', 'hard'],
    default: 'medium',
  },
  isRescheduled: {
    type: Boolean,
    default: false,
  },
  originalDate: {
    type: Date,
  },
}, {
  timestamps: true,
});

export default mongoose.model('Task', taskSchema);
