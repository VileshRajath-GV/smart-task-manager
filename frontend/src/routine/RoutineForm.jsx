import React, { useState } from 'react';
import { PlusCircle, AlertTriangle } from 'lucide-react';
import api from '../services/api';

const RoutineForm = ({ stats, onTaskCreated }) => {
  const [title, setTitle] = useState('');
  const [startTime, setStartTime] = useState('');
  const [hours, setHours] = useState(0);
  const [minutes, setMinutes] = useState(30); // Default to 30 mins
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const totalPlannedMinutes = stats?.totalPlannedMinutes || 0;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrors({});
    
    // Calculate total minutes
    const totalMinutes = (parseInt(hours, 10) * 60) + parseInt(minutes, 10);
    
    if (totalMinutes === 0) {
      setErrors({ expectedDuration: 'Duration must be at least 15 minutes.' });
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        title,
        startTime,
        expectedDuration: totalMinutes
      };

      await api.post('/routine/tasks', payload);
      
      // Clear form on success
      setTitle('');
      setStartTime('');
      setHours(0);
      setMinutes(30);
      
      if (onTaskCreated) {
        onTaskCreated();
      }
    } catch (err) {
      console.error('Failed to create routine task', err);
      if (err.response?.data?.validationErrors) {
        setErrors(err.response.data.validationErrors);
      } else {
        setErrors({ global: err.response?.data?.message || 'Failed to add task to routine.' });
      }
    } finally {
      setSubmitting(false);
    }
  };

  const hourOptions = Array.from({ length: 13 }, (_, i) => i); // 0 to 12
  const minuteOptions = [0, 15, 30, 45];

  return (
    <div className="form-container glass-panel">
      <h3 className="section-title">
        <PlusCircle className="icon" size={20} />
        Add to Routine
      </h3>
      
      <form onSubmit={handleSubmit} className="task-form">
        {errors.global && (
          <div className="error-message" style={{ color: 'var(--danger)', fontSize: '0.85rem' }}>
            {errors.global}
          </div>
        )}

        <div className="form-group">
          <label className="form-label" htmlFor="routine-title">Task Title</label>
          <input
            id="routine-title"
            type="text"
            className={`form-input ${errors.title ? 'input-error' : ''}`}
            placeholder="e.g. Morning Workout"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />
          {errors.title && (
            <span className="error-text" style={{ color: 'var(--danger)', fontSize: '0.75rem', marginTop: '4px' }}>
              {errors.title}
            </span>
          )}
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="routine-start-time">Start Time</label>
          <input
            id="routine-start-time"
            type="time"
            className={`form-input ${errors.startTime ? 'input-error' : ''}`}
            value={startTime}
            onChange={(e) => setStartTime(e.target.value)}
            required
          />
          {errors.startTime && (
            <span className="error-text" style={{ color: 'var(--danger)', fontSize: '0.75rem', marginTop: '4px' }}>
              {errors.startTime}
            </span>
          )}
        </div>

        <div className="form-group">
          <label className="form-label">Expected Duration</label>
          <div className="duration-inputs">
            <div>
              <select
                className="form-input"
                value={hours}
                onChange={(e) => setHours(parseInt(e.target.value, 10))}
                aria-label="Hours"
              >
                {hourOptions.map((h) => (
                  <option key={h} value={h}>
                    {h} hr{h !== 1 ? 's' : ''}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <select
                className="form-input"
                value={minutes}
                onChange={(e) => setMinutes(parseInt(e.target.value, 10))}
                aria-label="Minutes"
              >
                {minuteOptions.map((m) => (
                  <option key={m} value={m}>
                    {m} mins
                  </option>
                ))}
              </select>
            </div>
          </div>
          {errors.expectedDuration && (
            <span className="error-text" style={{ color: 'var(--danger)', fontSize: '0.75rem', marginTop: '4px' }}>
              {errors.expectedDuration}
            </span>
          )}
        </div>

        <button type="submit" className="submit-btn" disabled={submitting}>
          {submitting ? 'Adding...' : 'Add to Routine'}
        </button>
      </form>

      {totalPlannedMinutes > 960 && (
        <div className="limit-warning">
          <AlertTriangle size={16} />
          <span>⚠️ You've planned more than 16 available hours today</span>
        </div>
      )}
    </div>
  );
};

export default RoutineForm;
