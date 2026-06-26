import React from 'react';

const RoutineProgress = ({ stats }) => {
  const {
    totalPlannedMinutes = 0,
    completedMinutes = 0,
    remainingMinutes = 0,
    freeMinsInDay = 960,
    sleepMinutes = 480,
  } = stats || {};

  // Calculate total minutes to scale segments (handles cases where planned minutes exceed 16 hours)
  const totalMins = completedMinutes + remainingMinutes + freeMinsInDay + sleepMinutes;

  // SVG parameters
  const radius = 80;
  const strokeWidth = 20;
  const circumference = 2 * Math.PI * radius; // ~502.65

  // Calculate arc lengths
  const completedArc = (completedMinutes / totalMins) * circumference;
  const remainingArc = (remainingMinutes / totalMins) * circumference;
  const freeArc = (freeMinsInDay / totalMins) * circumference;
  const sleepArc = (sleepMinutes / totalMins) * circumference;

  // Offsets (accumulated negative lengths to stack segments chronologically/sequentially)
  const completedOffset = 0;
  const remainingOffset = -completedArc;
  const freeOffset = -(completedArc + remainingArc);
  const sleepOffset = -(completedArc + remainingArc + freeArc);

  // Completed hours formatted to 1 decimal place
  const completedHours = (completedMinutes / 60.0).toFixed(1);

  // Helper to format hours & minutes for display text
  const formatHrsMinsText = (totalMinutes) => {
    const hrs = Math.floor(totalMinutes / 60);
    const mins = totalMinutes % 60;
    
    if (hrs === 0) {
      return `${mins} mins`;
    } else if (mins === 0) {
      return `${hrs} hr${hrs > 1 ? 's' : ''}`;
    } else {
      return `${hrs} hr${hrs > 1 ? 's' : ''} ${mins} min${mins > 1 ? 's' : ''}`;
    }
  };

  return (
    <div className="routine-progress-card glass-panel">
      <h3 className="section-title-alt text-glow">Routine Progress</h3>
      
      <div className="donut-svg-wrapper">
        <svg width="200" height="200" viewBox="0 0 200 200">
          {/* Background circle */}
          <circle
            cx="100"
            cy="100"
            r={radius}
            className="circle-bg"
            strokeWidth={strokeWidth}
          />
          
          {/* Completed Segment (Green) */}
          {completedMinutes > 0 && (
            <circle
              cx="100"
              cy="100"
              r={radius}
              className="circle-segment"
              stroke="var(--routine-completed)"
              strokeWidth={strokeWidth}
              strokeDasharray={`${completedArc} ${circumference}`}
              strokeDashoffset={completedOffset}
            />
          )}

          {/* Remaining Segment (Amber) */}
          {remainingMinutes > 0 && (
            <circle
              cx="100"
              cy="100"
              r={radius}
              className="circle-segment"
              stroke="var(--routine-remaining)"
              strokeWidth={strokeWidth}
              strokeDasharray={`${remainingArc} ${circumference}`}
              strokeDashoffset={remainingOffset}
            />
          )}

          {/* Free Time Segment (Grey) */}
          {freeMinsInDay > 0 && (
            <circle
              cx="100"
              cy="100"
              r={radius}
              className="circle-segment"
              stroke="var(--routine-free)"
              strokeWidth={strokeWidth}
              strokeDasharray={`${freeArc} ${circumference}`}
              strokeDashoffset={freeOffset}
            />
          )}

          {/* Sleep Segment (Dark Blue) */}
          {sleepMinutes > 0 && (
            <circle
              cx="100"
              cy="100"
              r={radius}
              className="circle-segment"
              stroke="var(--routine-sleep)"
              strokeWidth={strokeWidth}
              strokeDasharray={`${sleepArc} ${circumference}`}
              strokeDashoffset={sleepOffset}
            />
          )}
        </svg>
        
        <div className="donut-center-text">
          <div className="donut-hours">{completedHours} / 16 hrs</div>
          <div className="donut-label">utilised today</div>
        </div>
      </div>

      <div className="legend-pills">
        <div className="legend-pill">
          <span className="legend-color-dot completed"></span>
          <span>Completed ({formatHrsMinsText(completedMinutes)})</span>
        </div>
        <div className="legend-pill">
          <span className="legend-color-dot remaining"></span>
          <span>Remaining ({formatHrsMinsText(remainingMinutes)})</span>
        </div>
        <div className="legend-pill">
          <span className="legend-color-dot free"></span>
          <span>Free Time ({formatHrsMinsText(freeMinsInDay)})</span>
        </div>
        <div className="legend-pill">
          <span className="legend-color-dot sleep"></span>
          <span>Sleep (8hrs)</span>
        </div>
      </div>

      <div className="donut-summary-text">
        You've completed <span>{formatHrsMinsText(completedMinutes)}</span> out of 16 available hours today.
      </div>
    </div>
  );
};

export default RoutineProgress;
