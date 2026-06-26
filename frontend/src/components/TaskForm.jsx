import React, { useState } from 'react';
import api from '../services/api';
import { PlusCircle, Calendar, AlertCircle } from 'lucide-react';

const TaskForm = ({ onTaskCreated }) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [deadline, setDeadline] = useState('');
  const [importance, setImportance] = useState('MEDIUM');
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  // Calculate tomorrow's date in YYYY-MM-DD format for default validation min limit
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const tomorrowStr = tomorrow.toISOString().split('T')[0];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrors({});
    setLoading(true);

    try {
      const response = await api.post('/tasks', {
        title,
        description,
        deadline,
        importance,
      });

      // Clear form on success
      setTitle('');
      setDescription('');
      setDeadline('');
      setImportance('MEDIUM');
      
      if (onTaskCreated) {
        onTaskCreated(response.data);
      }
    } catch (err) {
      console.error(err);
      if (err.response && err.response.data && err.response.data.validationErrors) {
        setErrors(err.response.data.validationErrors);
      } else if (err.response && err.response.data && err.response.data.message) {
        setErrors({ general: err.response.data.message });
      } else {
        setErrors({ general: 'Failed to create task. Please check details or connection.' });
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="glass-panel form-container">
      <h2 className="section-title">
        <PlusCircle className="icon" /> Create New Task
      </h2>
      
      {errors.general && (
        <div className="error-banner">
          <AlertCircle size={18} />
          <span>{errors.general}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="task-form">
        <div className="form-group">
          <label htmlFor="title">Task Title <span className="required">*</span></label>
          <input
            id="title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Design Dashboard Prototypes"
            className={errors.title ? 'input-error' : ''}
          />
          {errors.title && <span className="field-error">{errors.title}</span>}
        </div>

        <div className="form-group">
          <label htmlFor="description">Description (Optional)</label>
          <textarea
            id="description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe the scope, goals, and key results..."
            rows={3}
            className={errors.description ? 'input-error' : ''}
          />
          {errors.description && <span className="field-error">{errors.description}</span>}
        </div>

        <div className="form-grid">
          <div className="form-group">
            <label htmlFor="deadline">Deadline <span className="required">*</span></label>
            <div className="input-with-icon">
              <Calendar className="field-icon" size={16} />
              <input
                id="deadline"
                type="date"
                min={tomorrowStr}
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
                className={errors.deadline ? 'input-error' : ''}
              />
            </div>
            {errors.deadline && <span className="field-error">{errors.deadline}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="importance">Importance Level <span className="required">*</span></label>
            <select
              id="importance"
              value={importance}
              onChange={(e) => setImportance(e.target.value)}
              className={errors.importance ? 'input-error' : ''}
            >
              <option value="LOW">Low (Value: 10)</option>
              <option value="MEDIUM">Medium (Value: 30)</option>
              <option value="HIGH">High (Value: 50)</option>
            </select>
            {errors.importance && <span className="field-error">{errors.importance}</span>}
          </div>
        </div>

        <button type="submit" disabled={loading} className="btn btn-primary submit-btn">
          {loading ? 'Creating...' : 'Create Task'}
        </button>
      </form>
    </div>
  );
};

export default TaskForm;
