import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { format } from 'date-fns';
import toast from 'react-hot-toast';

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [todayTasks, setTodayTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const today = format(new Date(), 'yyyy-MM-dd');
      
      const [tasksRes, statsRes] = await Promise.all([
        axios.get(`/api/tasks?date=${today}`),
        axios.get('/api/performance/stats?days=7'),
      ]);

      setTodayTasks(tasksRes.data);
      setStats(statsRes.data);
    } catch (error) {
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const handleTaskStatus = async (taskId, newStatus) => {
    try {
      await axios.patch(`/api/tasks/${taskId}/status`, { status: newStatus });
      toast.success('Task updated!');
      fetchDashboardData();
    } catch (error) {
      toast.error('Failed to update task');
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

  const completedToday = todayTasks.filter(t => t.status === 'completed').length;
  const pendingToday = todayTasks.filter(t => t.status === 'pending').length;

  return (
    <div className="px-4 sm:px-6 lg:px-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        <p className="mt-2 text-gray-600">Welcome back! Here's your study overview.</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="card">
          <div className="flex items-center">
            <div className="flex-shrink-0 bg-primary-100 rounded-lg p-3">
              <span className="text-2xl">✅</span>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Today's Tasks</p>
              <p className="text-2xl font-bold text-gray-900">
                {completedToday}/{todayTasks.length}
              </p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="flex-shrink-0 bg-green-100 rounded-lg p-3">
              <span className="text-2xl">🔥</span>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Streak</p>
              <p className="text-2xl font-bold text-gray-900">
                {stats?.currentStreak || 0} days
              </p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="flex-shrink-0 bg-blue-100 rounded-lg p-3">
              <span className="text-2xl">⏱️</span>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Study Time (7d)</p>
              <p className="text-2xl font-bold text-gray-900">
                {stats ? Math.round(stats.totalStudyTime / 60) : 0}h
              </p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="flex-shrink-0 bg-purple-100 rounded-lg p-3">
              <span className="text-2xl">📊</span>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Completion Rate</p>
              <p className="text-2xl font-bold text-gray-900">
                {stats ? Math.round(stats.completionRate) : 0}%
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Today's Tasks */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold text-gray-900">Today's Tasks</h2>
            <Link to="/tasks" className="text-sm text-primary-600 hover:text-primary-700">
              View all →
            </Link>
          </div>
          
          {todayTasks.length === 0 ? (
            <div className="text-center py-8">
              <div className="text-4xl mb-2">📅</div>
              <p className="text-gray-500">No tasks scheduled for today</p>
              <Link to="/planner" className="text-primary-600 hover:text-primary-700 text-sm mt-2 inline-block">
                Create a study plan →
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {todayTasks.map((task) => (
                <div
                  key={task._id}
                  className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                >
                  <div className="flex-1">
                    <p className="font-medium text-gray-900">{task.title}</p>
                    <p className="text-sm text-gray-500">
                      {task.scheduledTime} • {task.subject}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    {task.status === 'pending' && (
                      <>
                        <button
                          onClick={() => handleTaskStatus(task._id, 'completed')}
                          className="px-3 py-1 text-sm bg-green-100 text-green-700 rounded hover:bg-green-200"
                        >
                          ✓
                        </button>
                        <button
                          onClick={() => handleTaskStatus(task._id, 'missed')}
                          className="px-3 py-1 text-sm bg-red-100 text-red-700 rounded hover:bg-red-200"
                        >
                          ✕
                        </button>
                      </>
                    )}
                    {task.status === 'completed' && (
                      <span className="px-3 py-1 text-sm bg-green-100 text-green-700 rounded">
                        Completed
                      </span>
                    )}
                    {task.status === 'missed' && (
                      <span className="px-3 py-1 text-sm bg-red-100 text-red-700 rounded">
                        Missed
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Quick Actions */}
        <div className="card">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Quick Actions</h2>
          <div className="space-y-3">
            <Link
              to="/planner"
              className="block w-full btn-primary text-center py-3"
            >
              📅 Create New Study Plan
            </Link>
            <Link
              to="/chatbot"
              className="block w-full btn-secondary text-center py-3"
            >
              🤖 Ask AI Coach
            </Link>
            <Link
              to="/progress"
              className="block w-full btn-secondary text-center py-3"
            >
              📈 View Progress
            </Link>
            {pendingToday > 0 && (
              <button
                onClick={async () => {
                  try {
                    await axios.post('/api/tasks/reschedule-missed');
                    toast.success('Missed tasks rescheduled!');
                    fetchDashboardData();
                  } catch (error) {
                    toast.error('Failed to reschedule tasks');
                  }
                }}
                className="block w-full bg-yellow-100 text-yellow-800 px-4 py-3 rounded-lg hover:bg-yellow-200 transition-colors font-medium"
              >
                🔄 Auto-Reschedule Missed Tasks
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
