import React, { useState } from 'react';
import TaskForm from './components/TaskForm';
import TaskList from './components/TaskList';
import RoutineView from './routine/RoutineView';

function App() {
  const [refreshKey, setRefreshKey] = useState(0);
  const [activeTab, setActiveTab] = useState('tasks'); // 'tasks' (default) or 'routine'

  const handleRefresh = () => {
    setRefreshKey((prevKey) => prevKey + 1);
  };

  return (
    <div className="app-container">
      <header className="app-header">
        <div className="view-toggle-container">
          <div className="pill-toggle-group">
            <button
              className={`pill-toggle-btn ${activeTab === 'tasks' ? 'active' : ''}`}
              onClick={() => setActiveTab('tasks')}
            >
              Priority Tasks
            </button>
            <button
              className={`pill-toggle-btn ${activeTab === 'routine' ? 'active' : ''}`}
              onClick={() => setActiveTab('routine')}
            >
              Daily Routine
            </button>
          </div>
        </div>
        
        <h1 className="app-title">
          Smart Task Manager
        </h1>
        <p className="app-subtitle">
          Real-time rule-based prioritization utilizing urgency, importance, and workload metrics
        </p>
      </header>

      {/* Priority Tasks View */}
      <main className="grid-layout" style={{ display: activeTab === 'tasks' ? 'grid' : 'none' }}>
        <aside className="sidebar-section">
          <TaskForm onTaskCreated={handleRefresh} />
        </aside>

        <section className="main-section">
          <TaskList refreshKey={refreshKey} onRefresh={handleRefresh} />
        </section>
      </main>

      {/* Daily Routine Tracker View */}
      <div style={{ display: activeTab === 'routine' ? 'block' : 'none' }}>
        <RoutineView />
      </div>
    </div>
  );
}

export default App;
