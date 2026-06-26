import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { Calendar, CheckCircle2, ArrowUpCircle, Play, Pause, RotateCcw, Timer } from 'lucide-react';

const TaskCard = ({ task, onTaskCompleted, isFeatured = false }) => {
  const [completing, setCompleting] = useState(false);
  const [elapsedTime, setElapsedTime] = useState(task.timeSpent || 0);
  const [isRunning, setIsRunning] = useState(false);

  // Synchronize with task prop changes (e.g. if loaded initially or refetched)
  useEffect(() => {
    setElapsedTime(task.timeSpent || 0);
  }, [task.timeSpent]);

  // Stopwatch Ticker logic
  useEffect(() => {
    let interval = null;
    if (isRunning) {
      interval = setInterval(() => {
        setElapsedTime((prev) => prev + 1);
      }, 1000);
    } else {
      clearInterval(interval);
    }
    return () => clearInterval(interval);
  }, [isRunning]);

  const getPriorityBadgeClass = (score) => {
    if (score > 60) return 'priority-high';
    if (score >= 30) return 'priority-medium';
    return 'priority-low';
  };

  const getImportanceLabelClass = (importance) => {
    switch (importance) {
      case 'HIGH': return 'importance-high';
      case 'MEDIUM': return 'importance-medium';
      case 'LOW': return 'importance-low';
      default: return '';
    }
  };

  const handleMarkComplete = async () => {
    // Pause the active timer and save elapsed time before mark complete
    if (isRunning) {
      setIsRunning(false);
      try {
        await api.patch(`/tasks/${task.id}/time`, { timeSpent: elapsedTime });
      } catch (err) {
        console.error('Failed to save time on complete', err);
      }
    }
    
    setCompleting(true);
    try {
      await api.patch(`/tasks/${task.id}/status`, { status: 'COMPLETED' });
      if (onTaskCompleted) {
        onTaskCompleted(task.id);
      }
    } catch (err) {
      console.error('Failed to mark task complete', err);
      alert('Failed to mark task complete. Please try again.');
    } finally {
      setCompleting(false);
    }
  };

  const handleToggleTimer = async () => {
    if (isRunning) {
      // Pause and Save to Database
      setIsRunning(false);
      try {
        await api.patch(`/tasks/${task.id}/time`, { timeSpent: elapsedTime });
      } catch (err) {
        console.error('Failed to save tracked time', err);
      }
    } else {
      setIsRunning(true);
    }
  };

  const handleResetTimer = async () => {
    setIsRunning(false);
    setElapsedTime(0);
    try {
      await api.patch(`/tasks/${task.id}/time`, { timeSpent: 0 });
    } catch (err) {
      console.error('Failed to reset tracked time', err);
    }
  };

  // Convert seconds to HH:MM:SS format
  const formatTime = (totalSeconds) => {
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    
    const pad = (num) => String(num).padStart(2, '0');
    return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
  };

  // Format date nicely
  const formatDate = (dateString) => {
    try {
      const options = { month: 'short', day: 'numeric', year: 'numeric' };
      return new Date(dateString).toLocaleDateString('en-US', options);
    } catch (e) {
      return dateString;
    }
  };

  // Calculate countdown time text
  const getCountdownText = (deadlineStr) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const deadline = new Date(deadlineStr);
    const localDeadline = new Date(deadline.getTime() + deadline.getTimezoneOffset() * 60000);
    localDeadline.setHours(0, 0, 0, 0);
    
    const diffTime = localDeadline - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) return "Due Today";
    if (diffDays === 1) return "1 day left";
    if (diffDays > 1) return `${diffDays} days left`;
    return `Overdue by ${Math.abs(diffDays)} day${Math.abs(diffDays) > 1 ? 's' : ''}`;
  };

  const todayStr = new Date().toISOString().split('T')[0];
  const isOverdue = task.deadline < todayStr;
  const countdownText = getCountdownText(task.deadline);

  return (
    <div className={`glass-panel task-card ${isFeatured ? 'task-card-featured' : ''} ${isOverdue ? 'task-card-overdue' : ''}`}>
      {isFeatured && (
        <div className="featured-badge">
          <ArrowUpCircle size={14} className="pulse-icon" /> Up Next
        </div>
      )}
      
      <div className="card-header">
        <div className="title-area">
          <h3 className="task-title">{task.title}</h3>
          {isOverdue && (
            <span className="badge overdue-badge pulse-icon">
              ⚠️ Overdue
            </span>
          )}
        </div>
        <span className={`badge priority-badge ${getPriorityBadgeClass(task.priorityScore)}`}>
          Priority Score: {task.priorityScore?.toFixed(1)}
        </span>
      </div>

      {task.description && (
        <p className="task-desc">{task.description}</p>
      )}

      {/* Active Work Stopwatch Tracker */}
      <div className={`task-timer-container ${isRunning ? 'timer-active' : ''}`}>
        <div className="timer-info">
          <Timer size={16} className={`timer-icon ${isRunning ? 'pulse-icon' : ''}`} />
          <span className="timer-label">Time Tracked:</span>
          <span className="timer-digits font-mono">{formatTime(elapsedTime)}</span>
        </div>
        <div className="timer-controls">
          <button 
            onClick={handleToggleTimer} 
            className={`timer-control-btn ${isRunning ? 'btn-pause' : 'btn-play'}`}
            title={isRunning ? 'Pause Timer' : 'Start Timer'}
          >
            {isRunning ? <Pause size={14} /> : <Play size={14} />}
          </button>
          <button 
            onClick={handleResetTimer} 
            className="timer-control-btn btn-reset"
            title="Reset Timer"
            disabled={elapsedTime === 0}
          >
            <RotateCcw size={14} />
          </button>
        </div>
      </div>

      <div className="card-footer">
        <div className="task-meta">
          <div className="meta-item">
            <Calendar size={14} className="meta-icon" />
            <span>Due: {formatDate(task.deadline)} ({countdownText})</span>
          </div>
          <div className="meta-item flex-center">
            <span className="meta-label">Importance:</span>
            <span className={`importance-indicator ${getImportanceLabelClass(task.importance)}`}>
              {task.importance}
            </span>
          </div>
        </div>

        <button 
          onClick={handleMarkComplete} 
          disabled={completing} 
          className="btn btn-success complete-btn"
        >
          <CheckCircle2 size={16} />
          <span>{completing ? 'Completing...' : 'Mark Complete'}</span>
        </button>
      </div>
    </div>
  );
};

export default TaskCard;
