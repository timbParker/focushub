import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useTimer } from '../context/TimerContext';
import './TimerIndicator.css';

const TimerIndicator = () => {
  const navigate = useNavigate();
  const { activeSession, timeRemaining, isTimerRunning, formatTime, isLoading } = useTimer();

  // Don't show if loading or no active session
  if (isLoading || !activeSession || timeRemaining <= 0) {
    return null;
  }

  const handleClick = () => {
    navigate('/login-success');
  };

  return (
    <div className="timer-indicator" onClick={handleClick} title="Click to return to dashboard">
      <div className={`timer-indicator-pulse ${isTimerRunning ? 'running' : 'paused'}`}></div>
      <div className="timer-indicator-content">
        <svg className="timer-indicator-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
          <circle cx="12" cy="12" r="10" strokeWidth="2" />
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6l4 2" />
        </svg>
        <div className="timer-indicator-info">
          <span className="timer-indicator-time">{formatTime(timeRemaining)}</span>
          <span className="timer-indicator-name">{activeSession.session_name}</span>
        </div>
        {!isTimerRunning && (
          <span className="timer-indicator-paused">PAUSED</span>
        )}
      </div>
    </div>
  );
};

export default TimerIndicator;
