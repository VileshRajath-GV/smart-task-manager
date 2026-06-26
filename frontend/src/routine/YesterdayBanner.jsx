import React, { useState, useEffect } from 'react';
import { AlertTriangle, ChevronDown, ChevronUp } from 'lucide-react';
import api from '../services/api';

const YesterdayBanner = ({ incompleteTasks, onRefresh }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [tasks, setTasks] = useState(incompleteTasks);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setTasks(incompleteTasks);
  }, [incompleteTasks]);

  if (!tasks || tasks.length === 0) return null;

  const handleCarryOverSingle = async (e, id) => {
    e.stopPropagation(); // Avoid toggling collapse when clicking button
    setLoading(true);
    try {
      await api.post(`/routine/carryover/${id}`);
      // Optimistically filter out of list
      setTasks(prev => prev.filter(t => t.id !== id));
      // Refresh today's list and stats in parent
      if (onRefresh) {
        await onRefresh();
      }
    } catch (err) {
      console.error('Failed to carry over task', err);
      alert(err.response?.data?.message || 'Failed to carry over task.');
    } finally {
      setLoading(false);
    }
  };

  const handleCarryOverAll = async (e) => {
    e.stopPropagation(); // Avoid toggling collapse
    setLoading(true);
    try {
      await api.post('/routine/carryover/all');
      setTasks([]); // Clear banner
      if (onRefresh) {
        await onRefresh();
      }
    } catch (err) {
      console.error('Failed to carry over all tasks', err);
      alert(err.response?.data?.message || 'Failed to carry over all tasks.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="yesterday-banner">
      <div className="yesterday-banner-header" onClick={() => setIsOpen(!isOpen)}>
        <div className="yesterday-banner-title">
          <AlertTriangle size={18} />
          <span>
            {tasks.length} task{tasks.length > 1 ? 's' : ''} incomplete yesterday
          </span>
        </div>
        <div className="yesterday-banner-actions">
          <button 
            className="yesterday-btn-all" 
            onClick={handleCarryOverAll}
            disabled={loading}
          >
            Carry Over All
          </button>
          {isOpen ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
        </div>
      </div>

      {isOpen && (
        <div className="yesterday-banner-content">
          {tasks.map((task) => (
            <div key={task.id} className="yesterday-item">
              <div className="yesterday-item-info">
                <span className="yesterday-item-title">{task.title}</span>
                <span className="yesterday-item-duration">
                  Starts: {task.startTime} | Duration: {task.expectedDurationFormatted}
                </span>
              </div>
              <button 
                className="yesterday-btn-single"
                onClick={(e) => handleCarryOverSingle(e, task.id)}
                disabled={loading}
              >
                Carry Over
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default YesterdayBanner;
