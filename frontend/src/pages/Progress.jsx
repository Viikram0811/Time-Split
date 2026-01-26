import { useEffect, useState } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { format, subDays } from 'date-fns';

const Progress = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [days, setDays] = useState(30);
  const [moodData, setMoodData] = useState({ stressLevel: 3, energyLevel: 3, mood: 3 });

  useEffect(() => {
    fetchStats();
  }, [days]);

  const fetchStats = async () => {
    try {
      const response = await axios.get(`/api/performance/stats?days=${days}`);
      setStats(response.data);
    } catch (error) {
      toast.error('Failed to load progress data');
    } finally {
      setLoading(false);
    }
  };

  const handleMoodSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post('/api/performance/log', {
        date: new Date().toISOString(),
        studyTime: 0,
        ...moodData,
      });
      toast.success('Mood logged successfully!');
      fetchStats();
    } catch (error) {
      toast.error('Failed to log mood');
    }
  };

  if (loading) {
    return (
      <div className="px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
        </div>
      </div>
    );
  }

  const chartData = stats?.dailyLogs?.map((log) => ({
    date: format(new Date(log.date), 'MMM dd'),
    studyTime: log.studyTime || 0,
    completed: log.tasksCompleted || 0,
    missed: log.tasksMissed || 0,
  })) || [];

  const subjectData = stats?.subjectStats
    ? Object.entries(stats.subjectStats).map(([subject, data]) => ({
        subject,
        completed: data.completed || 0,
        total: data.total || 0,
        percentage: data.total > 0 ? ((data.completed / data.total) * 100).toFixed(1) : 0,
      }))
    : [];

  return (
    <div className="px-4 sm:px-6 lg:px-8">
      <div className="mb-8">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Progress & Analytics</h1>
            <p className="mt-2 text-gray-600">Track your study performance</p>
          </div>
          <select
            className="input-field w-auto"
            value={days}
            onChange={(e) => setDays(e.target.value)}
          >
            <option value="7">Last 7 days</option>
            <option value="30">Last 30 days</option>
            <option value="90">Last 90 days</option>
          </select>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="card">
          <p className="text-sm font-medium text-gray-600">Total Study Time</p>
          <p className="text-3xl font-bold text-gray-900 mt-2">
            {stats ? Math.round(stats.totalStudyTime / 60) : 0}h
          </p>
          <p className="text-sm text-gray-500 mt-1">
            {stats ? Math.round((stats.totalStudyTime / 60) / days) : 0}h/day avg
          </p>
        </div>
        <div className="card">
          <p className="text-sm font-medium text-gray-600">Tasks Completed</p>
          <p className="text-3xl font-bold text-gray-900 mt-2">
            {stats?.totalTasksCompleted || 0}
          </p>
          <p className="text-sm text-gray-500 mt-1">
            {stats?.totalTasksMissed || 0} missed
          </p>
        </div>
        <div className="card">
          <p className="text-sm font-medium text-gray-600">Completion Rate</p>
          <p className="text-3xl font-bold text-gray-900 mt-2">
            {stats ? Math.round(stats.completionRate) : 0}%
          </p>
          <p className="text-sm text-gray-500 mt-1">Success rate</p>
        </div>
        <div className="card">
          <p className="text-sm font-medium text-gray-600">Current Streak</p>
          <p className="text-3xl font-bold text-gray-900 mt-2">
            {stats?.currentStreak || 0}
          </p>
          <p className="text-sm text-gray-500 mt-1">days in a row</p>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <div className="card">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Study Time Trend</h2>
          {chartData.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-[300px] text-gray-400">
              <div className="text-4xl mb-2">📊</div>
              <p>No data available</p>
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="studyTime" stroke="#0ea5e9" name="Study Time (min)" />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>

        <div className="card">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Task Completion</h2>
          {chartData.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-[300px] text-gray-400">
              <div className="text-4xl mb-2">📊</div>
              <p>No data available</p>
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="completed" fill="#10b981" name="Completed" />
                <Bar dataKey="missed" fill="#ef4444" name="Missed" />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Subject Performance */}
      {subjectData.length > 0 && (
        <div className="card mb-8">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Subject Performance</h2>
          <div className="space-y-4">
            {subjectData.map((item) => (
              <div key={item.subject}>
                <div className="flex justify-between items-center mb-2">
                  <span className="font-medium text-gray-900">{item.subject}</span>
                  <span className="text-sm text-gray-600">
                    {item.completed}/{item.total} ({item.percentage}%)
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-primary-600 h-2 rounded-full"
                    style={{ width: `${item.percentage}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Mood Tracker */}
      <div className="card">
        <h2 className="text-xl font-bold text-gray-900 mb-4">Daily Mood Check-in</h2>
        <form onSubmit={handleMoodSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Stress Level (1-5)
              </label>
              <input
                type="range"
                min="1"
                max="5"
                value={moodData.stressLevel}
                onChange={(e) => setMoodData({ ...moodData, stressLevel: parseInt(e.target.value) })}
                className="w-full"
              />
              <div className="flex justify-between text-xs text-gray-500 mt-1">
                <span>Low</span>
                <span className="font-medium">{moodData.stressLevel}</span>
                <span>High</span>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Energy Level (1-5)
              </label>
              <input
                type="range"
                min="1"
                max="5"
                value={moodData.energyLevel}
                onChange={(e) => setMoodData({ ...moodData, energyLevel: parseInt(e.target.value) })}
                className="w-full"
              />
              <div className="flex justify-between text-xs text-gray-500 mt-1">
                <span>Low</span>
                <span className="font-medium">{moodData.energyLevel}</span>
                <span>High</span>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Mood (1-5)
              </label>
              <input
                type="range"
                min="1"
                max="5"
                value={moodData.mood}
                onChange={(e) => setMoodData({ ...moodData, mood: parseInt(e.target.value) })}
                className="w-full"
              />
              <div className="flex justify-between text-xs text-gray-500 mt-1">
                <span>Low</span>
                <span className="font-medium">{moodData.mood}</span>
                <span>High</span>
              </div>
            </div>
          </div>
          <button type="submit" className="btn-primary">
            Log Mood
          </button>
        </form>
      </div>
    </div>
  );
};

export default Progress;
