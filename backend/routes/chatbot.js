import express from 'express';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { authenticate } from '../middleware/auth.js';
import Task from '../models/Task.js';
import StudyPlan from '../models/StudyPlan.js';
import PerformanceLog from '../models/PerformanceLog.js';

const router = express.Router();

// All routes require authentication
router.use(authenticate);

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');

// Chat with AI study coach
router.post('/chat', async (req, res) => {
  try {
    const { message } = req.body;

    if (!message) {
      return res.status(400).json({ message: 'Message is required' });
    }

    // Get user context
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const todayTasks = await Task.find({
      userId: req.user._id,
      scheduledDate: { $gte: today, $lte: new Date(today.getTime() + 86400000) },
    }).limit(5);

    const activePlans = await StudyPlan.find({
      userId: req.user._id,
      status: 'active',
    }).limit(3);

    const recentPerformance = await PerformanceLog.findOne({
      userId: req.user._id,
    }).sort({ date: -1 });

    // Build context for AI
    const context = `
User Profile:
- Name: ${req.user.name}
- Learning Style: ${req.user.learningStyle}
- Daily Study Hours: ${req.user.dailyStudyHours}
- Current Stress Level: ${req.user.stressLevel}/5
- Current Energy Level: ${req.user.energyLevel}/5

Today's Tasks:
${todayTasks.map(t => `- ${t.title} (${t.status}) at ${t.scheduledTime}`).join('\n')}

Active Study Plans:
${activePlans.map(p => `- ${p.title} (${p.completedTasks}/${p.totalTasks} completed)`).join('\n')}

Recent Performance:
${recentPerformance ? `- Consistency Streak: ${recentPerformance.consistencyStreak} days` : 'No recent data'}
`;

    const systemPrompt = `You are an AI study coach and personal tutor. Your role is to:
1. Help students with their study plans and scheduling
2. Explain concepts clearly and simply
3. Provide motivation and encouragement
4. Suggest study strategies based on their learning style
5. Help them recover from missed study sessions
6. Give stress-relief and time-management advice

Be friendly, supportive, and practical. Use the user's context to give personalized advice.`;

    // Combine system prompt, context, and user message for Gemini
    const fullPrompt = `${systemPrompt}\n\n${context}\n\nUser Question: ${message}\n\nPlease provide a helpful response as the study coach:`;

    const model = genAI.getGenerativeModel({ 
      model: 'gemini-pro',
      generationConfig: {
        temperature: 0.7,
        maxOutputTokens: 500,
      },
    });
    
    const result = await model.generateContent(fullPrompt);
    const aiResponse = result.response.text();

    res.json({
      response: aiResponse,
      timestamp: new Date(),
    });
  } catch (error) {
    console.error('Gemini API Error:', error);
    
    // Fallback response if API fails
    if (error.message?.includes('API key') || error.message?.includes('API_KEY')) {
      return res.status(500).json({
        message: 'Gemini API key not configured. Please add GEMINI_API_KEY to your .env file.',
        response: "I'm here to help! However, the AI service needs to be configured. Please set up your Gemini API key.",
      });
    }

    res.status(500).json({
      message: 'Error communicating with AI',
      response: "I'm sorry, I'm having trouble right now. Please try again later.",
    });
  }
});

// Get study recommendations
router.get('/recommendations', async (req, res) => {
  try {
    const { topic, subject } = req.query;

    if (!topic && !subject) {
      return res.status(400).json({ message: 'Topic or subject is required' });
    }

    const prompt = `As a study coach, provide 3-5 specific study resource recommendations for ${subject ? `the subject "${subject}"` : ''}${topic ? ` on the topic "${topic}"` : ''}. 
Include:
1. YouTube video suggestions (with brief descriptions)
2. Article/reading recommendations
3. Practice problem sources
4. Study techniques specific to this topic

Format as a JSON array with objects containing: type, title, description, and url (if applicable).`;

    const fullPrompt = `You are a helpful study coach. Provide practical, actionable study recommendations. Return responses in a structured format.\n\n${prompt}`;

    const model = genAI.getGenerativeModel({ 
      model: 'gemini-pro',
      generationConfig: {
        temperature: 0.7,
        maxOutputTokens: 500,
      },
    });
    
    const result = await model.generateContent(fullPrompt);
    const recommendations = result.response.text();

    res.json({
      recommendations,
      topic: topic || subject,
    });
  } catch (error) {
    console.error('Gemini API Error:', error);
    res.status(500).json({
      message: 'Error getting recommendations',
      recommendations: 'Please configure Gemini API key for recommendations.',
    });
  }
});

export default router;
