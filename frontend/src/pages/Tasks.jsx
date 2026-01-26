import { useEffect, useState } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { format, parseISO } from 'date-fns';

const Tasks = () => {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [selectedDate, setSelectedDate] = useState(format(new Date(), 'yyyy-MM-dd'));

  useEffect(() => {
    fetchTasks();
  }, [filter, selectedDate]);

  const fetchTasks = async () => {
    try {
      let url = '/api/tasks';
      const params = new URLSearchParams();
      
      if (filter !== 'all') {
        params.append('status', filter);
      }
      if (selectedDate) {
        params.append('date', selectedDate);
      }
      
      if (params.toString()) {
        url += `?${params.toString()}`;
      }

      const response = await axios.get(url);
      setTasks(response.data);
    } catch (error) {
      toast.error('Failed to load tasks');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (taskId, newStatus) => {
    try {
      await axios.patch(`/api/tasks/${taskId}/status`, { status: newStatus });
      toast.success('Task updated!');
      fetchTasks();
    } catch (error) {
      toast.error('Failed to update task');
    }
  };

  const handleReschedule = async () => {
    try {
      await axios.post('/api/tasks/reschedule-missed');
      toast.success('Missed tasks rescheduled!');
      fetchTasks();
    } catch (error) {
      toast.error('Failed to reschedule tasks');
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      pending: 'bg-yellow-100 text-yellow-800',
      'in-progress': 'bg-blue-100 text-blue-800',
      completed: 'bg-green-100 text-green-800',
      missed: 'bg-red-100 text-red-800',
      rescheduled: 'bg-purple-100 text-purple-800',
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  const getPriorityColor = (priority) => {
    const colors = {
      high: 'text-red-600',
      medium: 'text-yellow-600',
      low: 'text-green-600',
    };
    return colors[priority] || 'text-gray-600';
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

  const missedTasks = tasks.filter(t => t.status === 'missed');

  return (
    <div className="px-4 sm:px-6 lg:px-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Tasks</h1>
        <p className="mt-2 text-gray-600">Manage your study tasks</p>
      </div>

      {/* Filters */}
      <div className="card mb-6">
        <div className="flex flex-wrap gap-4 items-center">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Filter by Status
            </label>
            <select
              className="input-field"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
            >
              <option value="all">All Tasks</option>
              <option value="pending">Pending</option>
              <option value="in-progress">In Progress</option>
              <option value="completed">Completed</option>
              <option value="missed">Missed</option>
              <option value="rescheduled">Rescheduled</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Date
            </label>
            <input
              type="date"
              className="input-field"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
            />
          </div>
          {missedTasks.length > 0 && (
            <div className="flex items-end">
              <button
                onClick={handleReschedule}
                className="btn-primary"
              >
                🔄 Reschedule {missedTasks.length} Missed Task(s)
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Tasks List */}
      {tasks.length === 0 ? (
        <div className="card text-center py-12">
          <div className="text-6xl mb-4">📝</div>
          <p className="text-gray-500 text-lg">No tasks found</p>
          <p className="text-gray-400 text-sm mt-2">Try adjusting your filters or create a new study plan</p>
        </div>
      ) : (
        <div className="space-y-4">
          {tasks.map((task) => (
            <div key={task._id} className="card">
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="text-lg font-semibold text-gray-900">{task.title}</h3>
                    <span className={`px-2 py-1 text-xs font-medium rounded capitalize ${getStatusColor(task.status)}`}>
                      {task.status.replace('-', ' ')}
                    </span>
                    <span className={`text-sm font-medium capitalize ${getPriorityColor(task.priority)}`}>
                      {task.priority} priority
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-4 text-sm text-gray-600">
                    <span>📅 {format(parseISO(task.scheduledDate), 'MMM dd, yyyy')}</span>
                    <span>⏰ {task.scheduledTime}</span>
                    <span>📚 {task.subject}</span>
                    <span>⏱️ {task.duration} min</span>
                    {task.isRescheduled && (
                      <span className="text-purple-600">🔄 Rescheduled</span>
                    )}
                  </div>
                  {task.notes && (
                    <p className="mt-2 text-sm text-gray-600">{task.notes}</p>
                  )}
                </div>
                <div className="flex gap-2">
                  {task.status === 'pending' && (
                    <>
                      <button
                        onClick={() => handleStatusChange(task._id, 'in-progress')}
                        className="px-4 py-2 text-sm bg-blue-100 text-blue-700 rounded hover:bg-blue-200"
                      >
                        Start
                      </button>
                      <button
                        onClick={() => handleStatusChange(task._id, 'completed')}
                        className="px-4 py-2 text-sm bg-green-100 text-green-700 rounded hover:bg-green-200"
                      >
                        Complete
                      </button>
                      <button
                        onClick={() => handleStatusChange(task._id, 'missed')}
                        className="px-4 py-2 text-sm bg-red-100 text-red-700 rounded hover:bg-red-200"
                      >
                        Miss
                      </button>
                    </>
                  )}
                  {task.status === 'in-progress' && (
                    <button
                      onClick={() => handleStatusChange(task._id, 'completed')}
                      className="px-4 py-2 text-sm bg-green-100 text-green-700 rounded hover:bg-green-200"
                    >
                      Complete
                    </button>
                  )}
                  {task.status === 'missed' && (
                    <button
                      onClick={() => handleStatusChange(task._id, 'pending')}
                      className="px-4 py-2 text-sm bg-yellow-100 text-yellow-700 rounded hover:bg-yellow-200"
                    >
                      Re-add
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Tasks;
