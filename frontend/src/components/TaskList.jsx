import { useEffect, useState } from 'react';
import api from '../services/api';
import TaskCard from './TaskCard';
import { ListTodo, RefreshCw } from 'lucide-react';

const TaskList = ({ refreshKey, onRefresh }) => {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [hasNotified, setHasNotified] = useState(false);

  // Request browser desktop notification permissions on load
  useEffect(() => {
    if ("Notification" in window && Notification.permission === "default") {
      Notification.requestPermission();
    }
  }, []);

  const notifyUserOfAlerts = (loadedTasks) => {
    if (hasNotified) return;
    if (!("Notification" in window) || Notification.permission !== "granted") return;

    const todayStr = new Date().toISOString().split('T')[0];
    const overdue = loadedTasks.filter(t => t.deadline < todayStr);
    const dueToday = loadedTasks.filter(t => t.deadline === todayStr);

    if (overdue.length > 0) {
      new Notification("Smart Task Manager", {
        body: `⚠️ Warning: You have ${overdue.length} overdue task(s) requiring attention!`,
      });
      setHasNotified(true);
    } else if (dueToday.length > 0) {
      new Notification("Smart Task Manager", {
        body: `📅 Focus Area: You have ${dueToday.length} task(s) due today!`,
      });
      setHasNotified(true);
    }
  };

  const fetchTasks = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.get('/tasks/prioritized');
      setTasks(response.data);
      notifyUserOfAlerts(response.data);
    } catch (err) {
      console.error('Failed to fetch prioritized tasks', err);
      setError('Could not connect to database. Please make sure the backend is running.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [refreshKey]);

  const handleTaskCompleted = (id) => {
    // Remove completed task from local state immediately for responsive interface
    setTasks((prevTasks) => prevTasks.filter((task) => task.id !== id));
    // Let parent trigger a full re-fetch because completing this task reduces 
    // the workload for other tasks sharing the same deadline, changing their scores!
    if (onRefresh) {
      onRefresh();
    }
  };

  if (loading && tasks.length === 0) {
    return (
      <div className="status-container">
        <RefreshCw className="animate-spin text-accent" size={32} />
        <p>Calculating priority scores...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="status-container error-panel">
        <p>{error}</p>
        <button onClick={fetchTasks} className="btn btn-secondary">Retry</button>
      </div>
    );
  }

  if (tasks.length === 0) {
    return (
      <div className="glass-panel empty-tasks">
        <ListTodo size={48} className="icon-muted" />
        <h3>All Clear!</h3>
        <p>No pending tasks found. Enjoy your day, or create a new task using the form above.</p>
      </div>
    );
  }

  // Extract the single highest-priority task (first index in the sorted list)
  const highestPriorityTask = tasks[0];
  const remainingTasks = tasks.slice(1);

  // Find all incomplete tasks that are overdue (using date strings for timezone safety)
  const todayStr = new Date().toISOString().split('T')[0];
  const overdueTasks = tasks.filter(task => task.deadline < todayStr);

  return (
    <div className="task-list-container">
      {/* Overdue Alert Warning Banner */}
      {overdueTasks.length > 0 && (
        <div className="overdue-alert-banner glass-panel animate-pulse-slow">
          <span className="alert-emoji">⚠️</span>
          <div className="alert-content">
            <h4 className="alert-title">Attention: {overdueTasks.length} Overdue Task(s)</h4>
            <p className="alert-text">
              The following task(s) require immediate action:{" "}
              <span className="alert-task-names">{overdueTasks.map(t => t.title).join(', ')}</span>
            </p>
          </div>
        </div>
      )}

      {/* Highest Priority - Up Next section */}
      {highestPriorityTask && (
        <div className="featured-section">
          <h2 className="section-title-alt text-glow">🚀 Focus Area</h2>
          <TaskCard 
            task={highestPriorityTask} 
            onTaskCompleted={handleTaskCompleted}
            isFeatured={true}
          />
        </div>
      )}

      {/* Remaining Tasks section */}
      {remainingTasks.length > 0 && (
        <div className="remaining-section">
          <h2 className="section-title-alt">📋 Prioritized Backlog ({remainingTasks.length})</h2>
          <div className="tasks-grid">
            {remainingTasks.map((task) => (
              <TaskCard 
                key={task.id} 
                task={task} 
                onTaskCompleted={handleTaskCompleted}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default TaskList;
