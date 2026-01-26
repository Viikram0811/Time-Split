# Quick Setup Guide

## Environment Variables

### Backend (.env file)

Create a `.env` file in the `backend` directory with the following:

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/study-planner
JWT_SECRET=your_jwt_secret_key_here_change_this_to_a_random_string
GEMINI_API_KEY=your_gemini_api_key_here
NODE_ENV=development
```

**Important Notes:**
1. **JWT_SECRET**: Use a strong random string (e.g., generate with `openssl rand -base64 32`)
2. **MONGODB_URI**: 
   - For local MongoDB: `mongodb://localhost:27017/study-planner`
   - For MongoDB Atlas: `mongodb+srv://username:password@cluster.mongodb.net/study-planner`
3. **GEMINI_API_KEY**: Get from [https://aistudio.google.com/app/apikey](https://aistudio.google.com/app/apikey) or [https://makersuite.google.com/app/apikey](https://makersuite.google.com/app/apikey)

## Installation Steps

1. **Install Backend Dependencies**
   ```bash
   cd backend
   npm install
   ```

2. **Install Frontend Dependencies**
   ```bash
   cd ../frontend
   npm install
   ```

3. **Start MongoDB** (if using local)
   ```bash
   mongod
   ```

4. **Start Backend** (Terminal 1)
   ```bash
   cd backend
   npm run dev
   ```

5. **Start Frontend** (Terminal 2)
   ```bash
   cd frontend
   npm run dev
   ```

6. **Open Browser**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:5000

## Troubleshooting

### MongoDB Connection Error
- Make sure MongoDB is running
- Check your MONGODB_URI in .env file
- For MongoDB Atlas, ensure your IP is whitelisted

### Gemini API Error
- Verify your API key is correct
- Check your Google AI Studio account has API access enabled
- The app will still work without Gemini, but chatbot features won't function

### Port Already in Use
- Change PORT in backend/.env
- Update proxy in frontend/vite.config.js
