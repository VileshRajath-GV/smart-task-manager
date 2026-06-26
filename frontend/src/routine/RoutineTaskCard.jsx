import React, { useState } from 'react';
import { Check, Trash2, Clock } from 'lucide-react';
import api from '../services/api';

const RoutineTaskCard = ({ task, onTaskCompleted, onTaskDeleted }) => {
  const [loading, setLoading] = useState(false);

  // Helper to format start time ("HH:mm" -> "h:mm A")
  const formatTime = (timeStr) => {
    if (!timeStr) return '';
    const [hoursStr, minutesStr] = timeStr.split(':');
    const hours = parseInt(hoursStr, 10);
    const minutes = parseInt(minutesStr, 10);
    const ampm = hours >= 12 ? 'PM' : 'AM';
    const formattedHours = hours % 12 === 0 ? 12 : hours % 12;
    const formattedMinutes = String(minutes).padStart(2, '0');
    return `${formattedHours}:${formattedMinutes} ${ampm}`;
  };

  // Helper to format completed at time ("yyyy-MM-ddTHH:mm:ss" -> "h:mm A")
  const formatCompletedAt = (dateTimeStr) => {
    if (!dateTimeStr) return '';
    try {
      // Split ISO string to extract time cleanly and avoid local timezone conversion issues if offset is missing
      const timePart = dateTimeStr.split('T')[1];
      if (timePart) {
        const [hoursStr, minutesStr] = timePart.split(':');
        let hours = parseInt(hoursStr, 10);
        const minutes = parseInt(minutesStr, 10);
        const ampm = hours >= 12 ? 'PM' : 'AM';
        hours = hours % 12;
        hours = hours ? hours : 12;
        const minutesStrFormatted = String(minutes).padStart(2, '0');
        return `Completed at ${hours}:${minutesStrFormatted} ${ampm}`;
      }
      
      const date = new Date(dateTimeStr);
      let hours = date.getHours();
      const minutes = date.getMinutes();
      const ampm = hours >= 12 ? 'PM' : 'AM';
      hours = hours % 12;
      hours = hours ? hours : 12;
      return `Completed at ${hours}:${String(minutes).padStart(2, '0')} ${ampm}`;
    } catch (e) {
      return `Completed at ${dateTimeStr}`;
    }
  };

  const handleMarkComplete = async () => {
    if (task.completedToday) return;
    setLoading(true);
    try {
      const response = await api.patch(`/routine/${task.id}/complete`);
      if (onTaskCompleted) {
        onTaskCompleted(task.id, response.data);
      }
    } catch (err) {
      console.error('Failed to complete task', err);
      alert(err.response?.data?.message || 'Failed to complete task.');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm(`Are you sure you want to delete "${task.title}" from your routine?`)) {
      return;
    }
    setLoading(true);
    try {
      await api.delete(`/routine/${task.id}`);
      if (onTaskDeleted) {
        onTaskDeleted(task.id);
      }
    } catch (err) {
      console.error('Failed to delete task', err);
      alert(err.response?.data?.message || 'Failed to delete task.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={`routine-task-card glass-panel ${task.completedToday ? 'completed-card' : ''}`}>
      <div className="routine-task-card-left">
        <div className="routine-task-card-title-row">
          <h4 className="routine-task-card-title">{task.title}</h4>
          {task.carriedOver && (
            <span className="carried-over-badge">Carried Over</span>
          )}
        </div>
        
        {task.completedToday && task.completedAt && (
          <div className="completed-at-text">
            <Check size={14} />
            <span>{formatCompletedAt(task.completedAt)}</span>
          </div>
        )}

        <div className="routine-task-card-meta">
          <div className="routine-meta-item">
            <Clock size={14} />
            <span>{formatTime(task.startTime)}</span>
          </div>
          <div className="routine-meta-item">
            <span>•</span>
            <span>{task.expectedDurationFormatted}</span>
          </div>
        </div>
      </div>

      <div className="routine-task-card-actions">
        {!task.completedToday && (
          <button
            className="btn-complete-task"
            onClick={handleMarkComplete}
            disabled={loading}
            title="Mark Complete"
          >
            <Check size={16} />
          </button>
        )}
        <button
          className="btn-delete-task"
          onClick={handleDelete}
          disabled={loading}
          title="Delete Routine Task"
        >
          <Trash2 size={16} />
        </button>
      </div>
    </div>
  );
};

export default RoutineTaskCard;
