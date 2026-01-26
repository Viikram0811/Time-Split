# 📚 AI-Powered Study Planner

An intelligent study planning application that adapts to students' schedules, helps them recover from missed plans, tracks performance, reduces stress, and acts as a personal study coach.

## ✨ Features

### Core Features (MVP)
- ✅ **User Authentication** - Secure login and registration
- ✅ **Smart Study Planner** - Auto-generate study plans based on subjects, topics, and deadlines
- ✅ **Auto-Rescheduling** - Automatically redistribute missed tasks across remaining days
- ✅ **Task Management** - Track and manage study tasks with status updates
- ✅ **Performance Tracking** - Monitor study time, completion rates, and consistency streaks
- ✅ **AI Chatbot** - Personal study coach powered by Google Gemini

### Additional Features
- 📊 **Progress Analytics** - Visual charts and statistics
- 😌 **Mood Tracking** - Log stress, energy, and mood levels
- 📈 **Subject Performance** - Track performance by subject
- 🔔 **Smart Notifications** - (Ready for integration)

## 🛠️ Tech Stack

### Backend
- **Node.js** + **Express** - RESTful API
- **MongoDB** + **Mongoose** - Database
- **JWT** - Authentication
- **Google Gemini API** - AI chatbot and recommendations
- **bcryptjs** - Password hashing

### Frontend
- **React** - UI framework
- **Vite** - Build tool
- **Tailwind CSS** - Styling
- **React Router** - Navigation
- **Axios** - HTTP client
- **Recharts** - Data visualization
- **React Hot Toast** - Notifications

## 📋 Prerequisites

- Node.js (v16 or higher)
- MongoDB (local or cloud instance)
- Google Gemini API key (for AI features)

## 🚀 Installation & Setup

### 1. Clone the repository

```bash
cd vikram
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file in the `backend` directory:

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/study-planner
JWT_SECRET=your_jwt_secret_key_here_change_this
GEMINI_API_KEY=your_gemini_api_key_here
NODE_ENV=development
```

**Important:** 
- Replace `your_jwt_secret_key_here_change_this` with a strong random string
- Get your Gemini API key from [https://makersuite.google.com/app/apikey](https://makersuite.google.com/app/apikey) or [https://aistudio.google.com/app/apikey](https://aistudio.google.com/app/apikey)

### 3. Frontend Setup

```bash
cd ../frontend
npm install
```

### 4. Start MongoDB

Make sure MongoDB is running on your system:

```bash
# If using local MongoDB
mongod

# Or use MongoDB Atlas (cloud) and update MONGODB_URI in .env
```

### 5. Run the Application

**Terminal 1 - Backend:**
```bash
cd backend
npm run dev
```

The backend will run on `http://localhost:5000`

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```

The frontend will run on `http://localhost:3000`

## 📖 Usage Guide

### 1. Register/Login
- Create a new account or login with existing credentials
- Set your learning style and daily study hours during registration

### 2. Create a Study Plan
- Go to "Planner" page
- Enter plan title, start/end dates, and daily study hours
- Add subjects with topics (comma-separated)
- Set priority levels for each subject
- Click "Create Study Plan" - tasks will be auto-generated!

### 3. Manage Tasks
- View all tasks on the "Tasks" page
- Filter by status or date
- Mark tasks as completed, in-progress, or missed
- Auto-reschedule missed tasks with one click

### 4. Track Progress
- View analytics on the "Progress" page
- See study time trends, completion rates, and streaks
- Log daily mood (stress, energy, mood levels)
- View subject-wise performance

### 5. Chat with AI Coach
- Ask questions about study planning
- Get motivation and tips
- Request explanations of concepts
- Get help with time management

## 🗂️ Project Structure

```
vikram/
├── backend/
│   ├── models/          # MongoDB models (User, StudyPlan, Task, PerformanceLog)
│   ├── routes/          # API routes (auth, studyPlans, tasks, performance, chatbot)
│   ├── middleware/      # Authentication middleware
│   ├── utils/           # Scheduler logic for auto-rescheduling
│   ├── server.js        # Express server entry point
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── components/  # Reusable components (Layout)
│   │   ├── context/     # React context (AuthContext)
│   │   ├── pages/       # Page components (Dashboard, Planner, Tasks, etc.)
│   │   ├── App.jsx      # Main app component
│   │   └── main.jsx     # Entry point
│   └── package.json
│
└── README.md
```

## 🔌 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user

### Study Plans
- `GET /api/study-plans` - Get all study plans
- `POST /api/study-plans` - Create new study plan
- `GET /api/study-plans/:id` - Get single study plan
- `PUT /api/study-plans/:id` - Update study plan
- `DELETE /api/study-plans/:id` - Delete study plan

### Tasks
- `GET /api/tasks` - Get all tasks (with filters)
- `PATCH /api/tasks/:id/status` - Update task status
- `POST /api/tasks/reschedule-missed` - Auto-reschedule missed tasks
- `POST /api/tasks/:id/miss` - Mark task as missed

### Performance
- `POST /api/performance/log` - Log performance data
- `GET /api/performance/stats` - Get performance statistics
- `GET /api/performance/log/:date` - Get log for specific date

### Chatbot
- `POST /api/chatbot/chat` - Chat with AI coach
- `GET /api/chatbot/recommendations` - Get study recommendations

## 🎯 Key Features Explained

### Auto-Rescheduling Algorithm
When tasks are missed, the system:
1. Identifies all missed tasks
2. Calculates remaining days until deadline
3. Redistributes tasks evenly across available days
4. Prioritizes high-priority tasks
5. Respects daily study hour limits

### AI Chatbot
The chatbot uses Google Gemini Pro and has context about:
- User's current tasks
- Active study plans
- Performance history
- Learning style and preferences

## 🔒 Security Notes

- Passwords are hashed using bcryptjs
- JWT tokens for authentication
- API routes protected with authentication middleware
- Input validation using express-validator

## 🚧 Future Enhancements

- [ ] Email notifications for reminders
- [ ] Push notifications (mobile)
- [ ] Resource recommendations with links
- [ ] Advanced ML for schedule optimization
- [ ] Gamification (badges, achievements)
- [ ] Study groups and collaboration
- [ ] Mobile app (React Native)

## 📝 License

This project is open source and available for educational purposes.

## 🤝 Contributing

Feel free to fork, modify, and use this project for your own purposes!

## 📧 Support

For issues or questions, please open an issue in the repository.

---

**Built with ❤️ using MERN Stack**
