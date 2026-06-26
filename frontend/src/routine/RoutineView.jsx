import React, { useState, useEffect } from 'react';
import RoutineProgress from './RoutineProgress';
import YesterdayBanner from './YesterdayBanner';
import RoutineTaskCard from './RoutineTaskCard';
import RoutineForm from './RoutineForm';
import api from '../services/api';
import { ListTodo, CheckSquare } from 'lucide-react';

const RoutineView = () => {
  const [incompleteTasks, setIncompleteTasks] = useState([]);
  const [completedTasks, setCompletedTasks] = useState([]);
  const [yesterdayIncomplete, setYesterdayIncomplete] = useState([]);
  const [stats, setStats] = useState({});
  const [sortBy, setSortBy] = useState('time'); // 'time' (default) or 'entry'
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    try {
      const todayRes = await api.get('/routine/today');
      setIncompleteTasks(todayRes.data.incomplete || []);
      setCompletedTasks(todayRes.data.completed || []);
      setStats(todayRes.data.stats || {});

      const yesterdayRes = await api.get('/routine/yesterday/incomplete');
      setYesterdayIncomplete(yesterdayRes.data || []);
    } catch (err) {
      console.error('Failed to fetch daily routine data', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleTaskCompleted = (taskId, updatedStats) => {
    // Optimistic UI updates
    const taskToMove = incompleteTasks.find((t) => t.id === taskId);
    if (taskToMove) {
      setIncompleteTasks((prev) => prev.filter((t) => t.id !== taskId));
      const nowStr = new Date().toISOString();
      const updatedTask = {
        ...taskToMove,
        completedToday: true,
        completedAt: nowStr,
      };
      setCompletedTasks((prev) => [updatedTask, ...prev]);
    }
    if (updatedStats) {
      setStats(updatedStats);
    }
    // Deep refetch to sync background logs and stats fully
    fetchData();
  };

  const handleTaskDeleted = () => {
    // Refresh to fetch fresh list and updated stats
    fetchData();
  };

  const handleTaskCreated = () => {
    // Refresh lists and stats
    fetchData();
  };

  // Perform frontend sorting on active/incomplete tasks
  const sortedIncomplete = [...incompleteTasks].sort((a, b) => {
    if (sortBy === 'time') {
      // Sort by start_time ascending (e.g. "06:00" vs "15:00")
      return a.startTime.localeCompare(b.startTime);
    } else {
      // Sort by entry order (createdAt timestamp)
      const dateA = new Date(a.createdAt || 0);
      const dateB = new Date(b.createdAt || 0);
      return dateA - dateB;
    }
  });

  // Sort completed tasks by start time for neat rendering
  const sortedCompleted = [...completedTasks].sort((a, b) => 
    a.startTime.localeCompare(b.startTime)
  );

  return (
    <div className="routine-view-container">
      {/* 1. Yesterday Collapsible Banner */}
      <YesterdayBanner 
        incompleteTasks={yesterdayIncomplete} 
        onRefresh={fetchData} 
      />

      {/* 2. SVG Donut Progress Graph */}
      <RoutineProgress stats={stats} />

      {/* 3. Main Action Grid */}
      <div className="routine-grid-columns">
        {/* Left Side: Form */}
        <aside className="sidebar-section">
          <RoutineForm 
            stats={stats} 
            onTaskCreated={handleTaskCreated} 
          />
        </aside>

        {/* Right Side: Two-column lists */}
        <section className="main-section">
          <div className="routine-grid-columns" style={{ gap: '1.5rem' }}>
            
            {/* Incomplete Column */}
            <div className="task-list-container">
              <div className="sort-toggle-container">
                <h3 className="routine-column-title">
                  <ListTodo size={18} />
                  <span>Today's Tasks</span>
                  <span>{incompleteTasks.length}</span>
                </h3>
                
                {/* [New Detail 1] Pill Sort Toggles */}
                <div className="sort-toggle-group">
                  <button
                    className={`sort-toggle-btn ${sortBy === 'time' ? 'active' : ''}`}
                    onClick={() => setSortBy('time')}
                  >
                    Sort by Time
                  </button>
                  <button
                    className={`sort-toggle-btn ${sortBy === 'entry' ? 'active' : ''}`}
                    onClick={() => setSortBy('entry')}
                  >
                    Sort by Entry
                  </button>
                </div>
              </div>

              <div className="routine-tasks-list">
                {loading ? (
                  <div className="routine-empty-state">Loading...</div>
                ) : sortedIncomplete.length === 0 ? (
                  <div className="routine-empty-state">
                    <span>No pending tasks for today.</span>
                    <span>Enjoy your free time!</span>
                  </div>
                ) : (
                  sortedIncomplete.map((task) => (
                    <RoutineTaskCard
                      key={task.id}
                      task={task}
                      onTaskCompleted={handleTaskCompleted}
                      onTaskDeleted={handleTaskDeleted}
                    />
                  ))
                )}
              </div>
            </div>

            {/* Completed Column */}
            <div className="task-list-container">
              <h3 className="routine-column-title" style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem', marginBottom: '1.25rem' }}>
                <CheckSquare size={18} />
                <span>Completed</span>
                <span style={{ color: 'var(--routine-completed)' }}>{completedTasks.length}</span>
              </h3>

              <div className="routine-tasks-list">
                {loading ? (
                  <div className="routine-empty-state">Loading...</div>
                ) : sortedCompleted.length === 0 ? (
                  <div className="routine-empty-state">
                    <span>No tasks completed yet.</span>
                    <span>Get started on your routine!</span>
                  </div>
                ) : (
                  sortedCompleted.map((task) => (
                    <RoutineTaskCard
                      key={task.id}
                      task={task}
                      onTaskDeleted={handleTaskDeleted}
                    />
                  ))
                )}
              </div>

            </div>

          </div>
        </section>
      </div>
    </div>
  );
};

export default RoutineView;
