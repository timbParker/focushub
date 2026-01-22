import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { supabase } from '../supabaseClient';
import { useAuth } from './authcontext';

const TimerContext = createContext();

export const useTimer = () => {
  const context = useContext(TimerContext);
  if (!context) {
    throw new Error('useTimer must be used within a TimerProvider');
  }
  return context;
};

export const TimerProvider = ({ children }) => {
  const { user } = useAuth();
  const [activeSession, setActiveSession] = useState(null);
  const [timeRemaining, setTimeRemaining] = useState(0);
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // Calculate time remaining based on started_at and duration
  const calculateTimeRemaining = useCallback((session) => {
    if (!session || session.status !== 'in_progress') return 0;
    
    const startedAt = new Date(session.started_at).getTime();
    const totalDuration = session.duration_minutes * 60 * 1000; // in milliseconds
    const elapsed = Date.now() - startedAt;
    const remaining = Math.max(0, Math.floor((totalDuration - elapsed) / 1000));
    
    return remaining;
  }, []);

  // Fetch and restore active session
  const restoreActiveSession = useCallback(async () => {
    if (!user) {
      setIsLoading(false);
      return;
    }

    try {
      const { data, error } = await supabase
        .from('focus_sessions')
        .select('*')
        .eq('user_id', user.id)
        .eq('status', 'in_progress')
        .order('started_at', { ascending: false })
        .limit(1)
        .single();

      if (error) {
        if (error.code !== 'PGRST116') {
          console.error('Error checking for active session:', error);
        }
        setActiveSession(null);
        setTimeRemaining(0);
        setIsTimerRunning(false);
        setIsLoading(false);
        return;
      }

      if (data) {
        const remaining = calculateTimeRemaining(data);
        
        if (remaining > 0) {
          setActiveSession(data);
          setTimeRemaining(remaining);
          setIsTimerRunning(true);
        } else {
          // Session has expired, mark it as completed
          await supabase
            .from('focus_sessions')
            .update({
              status: 'completed',
              completed_at: new Date().toISOString(),
              time_remaining_seconds: 0
            })
            .eq('id', data.id);
          
          setActiveSession(null);
          setTimeRemaining(0);
          setIsTimerRunning(false);
        }
      }
    } catch (error) {
      console.error('Error restoring active session:', error);
    } finally {
      setIsLoading(false);
    }
  }, [user, calculateTimeRemaining]);

  // Initialize on mount and when user changes
  useEffect(() => {
    restoreActiveSession();
  }, [restoreActiveSession]);

  // Timer countdown effect
  useEffect(() => {
    if (!isTimerRunning || timeRemaining <= 0) return;

    const interval = setInterval(() => {
      setTimeRemaining((prev) => {
        if (prev <= 1) {
          handleSessionComplete();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [isTimerRunning]);

  // Handle session completion
  const handleSessionComplete = async () => {
    setIsTimerRunning(false);
    
    if (activeSession) {
      try {
        await supabase
          .from('focus_sessions')
          .update({
            status: 'completed',
            completed_at: new Date().toISOString(),
            time_remaining_seconds: 0
          })
          .eq('id', activeSession.id);
        
        setActiveSession(null);
        setTimeRemaining(0);
      } catch (error) {
        console.error('Error completing session:', error);
      }
    }
  };

  // Start a new session
  const startSession = async (sessionName, durationMinutes) => {
    if (!user) return null;

    try {
      const { data, error } = await supabase
        .from('focus_sessions')
        .insert([
          {
            user_id: user.id,
            session_name: sessionName,
            duration_minutes: durationMinutes,
            time_remaining_seconds: durationMinutes * 60,
            status: 'in_progress',
            started_at: new Date().toISOString()
          }
        ])
        .select()
        .single();

      if (error) throw error;

      setActiveSession(data);
      setTimeRemaining(durationMinutes * 60);
      setIsTimerRunning(true);
      
      return data;
    } catch (error) {
      console.error('Error creating session:', error);
      return null;
    }
  };

  // Pause the timer
  const pauseTimer = () => {
    setIsTimerRunning(false);
  };

  // Resume the timer
  const resumeTimer = () => {
    if (activeSession && timeRemaining > 0) {
      setIsTimerRunning(true);
    }
  };

  // Toggle pause/resume
  const toggleTimer = () => {
    if (isTimerRunning) {
      pauseTimer();
    } else {
      resumeTimer();
    }
  };

  // Stop the session
  const stopSession = async () => {
    if (!activeSession) return;

    try {
      await supabase
        .from('focus_sessions')
        .update({
          status: 'stopped',
          completed_at: new Date().toISOString(),
          time_remaining_seconds: timeRemaining
        })
        .eq('id', activeSession.id);

      setIsTimerRunning(false);
      setTimeRemaining(0);
      setActiveSession(null);
    } catch (error) {
      console.error('Error stopping session:', error);
    }
  };

  // Format time for display
  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const value = {
    activeSession,
    timeRemaining,
    isTimerRunning,
    isLoading,
    startSession,
    pauseTimer,
    resumeTimer,
    toggleTimer,
    stopSession,
    formatTime,
    restoreActiveSession
  };

  return (
    <TimerContext.Provider value={value}>
      {children}
    </TimerContext.Provider>
  );
};

export default TimerContext;
