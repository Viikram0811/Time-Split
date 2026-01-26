import { useState } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import { format } from 'date-fns';

const StudyPlanner = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    startDate: '',
    endDate: '',
    dailyStudyHours: 4,
    subjects: [{ name: '', topics: '', priority: 'medium' }],
  });

  const handleSubjectChange = (index, field, value) => {
    const newSubjects = [...formData.subjects];
    if (field === 'topics') {
      newSubjects[index].topics = value;
    } else {
      newSubjects[index][field] = value;
    }
    setFormData({ ...formData, subjects: newSubjects });
  };

  const addSubject = () => {
    setFormData({
      ...formData,
      subjects: [...formData.subjects, { name: '', topics: '', priority: 'medium' }],
    });
  };

  const removeSubject = (index) => {
    const newSubjects = formData.subjects.filter((_, i) => i !== index);
    setFormData({ ...formData, subjects: newSubjects });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validate dates
    if (formData.startDate && formData.endDate && new Date(formData.endDate) < new Date(formData.startDate)) {
      toast.error('End date must be after start date');
      return;
    }
    
    // Validate subjects
    const hasEmptySubjects = formData.subjects.some(
      (subject) => !subject.name.trim() || !subject.topics.trim()
    );
    if (hasEmptySubjects) {
      toast.error('Please fill in all subject fields');
      return;
    }
    
    setLoading(true);

    try {
      // Format subjects for API
      const formattedSubjects = formData.subjects.map((subject) => ({
        name: subject.name,
        topics: subject.topics.split(',').map((t) => t.trim()).filter((t) => t),
        priority: subject.priority,
      }));

      const payload = {
        title: formData.title,
        startDate: formData.startDate,
        endDate: formData.endDate,
        dailyStudyHours: formData.dailyStudyHours,
        subjects: formattedSubjects,
      };

      await axios.post('/api/study-plans', payload);
      toast.success('Study plan created successfully!');
      navigate('/tasks');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to create study plan');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Create Study Plan</h1>

        <form onSubmit={handleSubmit} className="card space-y-6">
          {/* Basic Info */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Plan Title
            </label>
            <input
              type="text"
              required
              className="input-field"
              placeholder="e.g., Final Exam Preparation"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Start Date
              </label>
              <input
                type="date"
                required
                min={format(new Date(), 'yyyy-MM-dd')}
                className="input-field"
                value={formData.startDate}
                onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                End Date
              </label>
              <input
                type="date"
                required
                min={formData.startDate || undefined}
                className="input-field"
                value={formData.endDate}
                onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Daily Study Hours
            </label>
            <input
              type="number"
              min="1"
              max="12"
              required
              className="input-field"
              value={formData.dailyStudyHours}
              onChange={(e) => setFormData({ ...formData, dailyStudyHours: parseInt(e.target.value) })}
            />
          </div>

          {/* Subjects */}
          <div>
            <div className="flex justify-between items-center mb-4">
              <label className="block text-sm font-medium text-gray-700">
                Subjects & Topics
              </label>
              <button
                type="button"
                onClick={addSubject}
                className="text-sm text-primary-600 hover:text-primary-700"
              >
                + Add Subject
              </button>
            </div>

            <div className="space-y-4">
              {formData.subjects.map((subject, index) => (
                <div key={index} className="p-4 border border-gray-200 rounded-lg">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-3">
                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-1">
                        Subject Name
                      </label>
                      <input
                        type="text"
                        required
                        className="input-field text-sm"
                        placeholder="e.g., Mathematics"
                        value={subject.name}
                        onChange={(e) => handleSubjectChange(index, 'name', e.target.value)}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-1">
                        Priority
                      </label>
                      <select
                        className="input-field text-sm"
                        value={subject.priority}
                        onChange={(e) => handleSubjectChange(index, 'priority', e.target.value)}
                      >
                        <option value="high">High</option>
                        <option value="medium">Medium</option>
                        <option value="low">Low</option>
                      </select>
                    </div>
                    <div className="flex items-end">
                      {formData.subjects.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeSubject(index)}
                          className="w-full px-3 py-2 text-sm bg-red-100 text-red-700 rounded hover:bg-red-200"
                        >
                          Remove
                        </button>
                      )}
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">
                      Topics (comma-separated)
                    </label>
                    <input
                      type="text"
                      required
                      className="input-field text-sm"
                      placeholder="e.g., Algebra, Geometry, Calculus"
                      value={subject.topics}
                      onChange={(e) => handleSubjectChange(index, 'topics', e.target.value)}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex gap-4">
            <button
              type="submit"
              disabled={loading}
              className="flex-1 btn-primary py-3"
            >
              {loading ? 'Creating Plan...' : 'Create Study Plan'}
            </button>
            <button
              type="button"
              onClick={() => navigate('/')}
              className="px-6 btn-secondary py-3"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default StudyPlanner;
