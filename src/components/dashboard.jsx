import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/authcontext';
import { useTimer } from '../context/TimerContext';
import { supabase } from '../supabaseClient';
import { chatWithAI, analyzeFileContent } from '../googleAi';
import { 
  uploadSessionFile, 
  getSessionFiles, 
  deleteSessionFile,
  openFile,
  formatFileSize,
  getFileIcon 
} from '../fileUploadService';
import { 
  getAuthUrl, 
  getTokenFromUrl, 
  setTokenToStorage, 
  getTokenFromStorage,
  logout as youtubeLogout 
} from '../youtubeAuth';
import { 
  searchMusic, 
  getTrendingMusic 
} from '../youtubeAPI';
import { useTheme } from '../context/ThemeContext';
import Dock from './icons';
import './dashboard.css';

const Dashboard = () => {
  const navigate = useNavigate();
  const { user, signOut } = useAuth();
  const { isDarkMode, toggleTheme } = useTheme();
  const { 
    activeSession, 
    timeRemaining, 
    isTimerRunning, 
    isLoading: isRestoringSession,
    startSession,
    toggleTimer,
    stopSession,
    formatTime
  } = useTimer();
  
  const [showNewSessionModal, setShowNewSessionModal] = useState(false);
  const [sessionName, setSessionName] = useState('');
  const [duration, setDuration] = useState('25');
  const [sessions, setSessions] = useState([]);
  const [userProfile, setUserProfile] = useState(null);
  const [uploadedFile, setUploadedFile] = useState(null);
  const [chatMessages, setChatMessages] = useState([]);
  const [chatInput, setChatInput] = useState('');
  const [isAiTyping, setIsAiTyping] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [sessionFiles, setSessionFiles] = useState([]);
  const [isUploadingFile, setIsUploadingFile] = useState(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  
  // YouTube Music State
  const [youtubeToken, setYoutubeToken] = useState(null);
  const [musicVideos, setMusicVideos] = useState([]);
  const [currentVideo, setCurrentVideo] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoadingMusic, setIsLoadingMusic] = useState(false);
  const [musicError, setMusicError] = useState(null);
  const [playerKey, setPlayerKey] = useState(0); // Key to force iframe remount

  // Get current session ID from context
  const currentSessionId = activeSession?.id || null;

  // Fetch user profile and sessions
  useEffect(() => {
    if (user) {
      fetchUserProfile();
      fetchSessions();
    }
  }, [user]);

  // Fetch session files when current session changes
  useEffect(() => {
    if (currentSessionId) {
      fetchSessionFilesData();
    } else {
      setSessionFiles([]);
    }
  }, [currentSessionId]);

  // Prevent body scroll when mobile menu is open
  useEffect(() => {
    if (isMobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isMobileMenuOpen]);

  // YouTube Authentication - Check for token on mount
  useEffect(() => {
    const token = getTokenFromStorage();
    if (token) {
      setYoutubeToken(token);
    }

    // Check if returning from OAuth
    const urlToken = getTokenFromUrl();
    if (urlToken.access_token) {
      setTokenToStorage(urlToken.access_token);
      setYoutubeToken(urlToken.access_token);
      // Clean up URL
      window.history.replaceState({}, document.title, window.location.pathname);
    }
  }, []);

  // Load trending music on mount
  useEffect(() => {
    loadTrendingMusic();
  }, []);

  const loadTrendingMusic = async () => {
    try {
      setIsLoadingMusic(true);
      setMusicError(null);
      const data = await getTrendingMusic();
      setMusicVideos(data.items || []);
    } catch (error) {
      console.error('Error loading trending music:', error);
      if (error.message.includes('not configured')) {
        setMusicError('API key not configured');
      } else if (error.response?.status === 403) {
        setMusicError('API key invalid or restricted');
      } else {
        setMusicError('Failed to load music');
      }
    } finally {
      setIsLoadingMusic(false);
    }
  };

  const handleYoutubeAuth = () => {
    window.location.href = getAuthUrl();
  };

  const handleYoutubeLogout = () => {
    youtubeLogout();
    setYoutubeToken(null);
  };

  const handleSearchMusic = async (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;

    try {
      setIsLoadingMusic(true);
      setMusicError(null);
      const data = await searchMusic(searchQuery);
      setMusicVideos(data.items || []);
    } catch (error) {
      console.error('Error searching music:', error);
      if (error.message.includes('not configured')) {
        setMusicError('API key not configured');
      } else if (error.response?.status === 403) {
        setMusicError('API key invalid or restricted');
      } else {
        setMusicError('Search failed');
      }
    } finally {
      setIsLoadingMusic(false);
    }
  };

  const handlePlayVideo = (video) => {
    const videoId = video.id.videoId || video.id;
    setCurrentVideo(videoId);
    setIsPlaying(true);
  };

  const handleTogglePlay = () => {
    if (isPlaying) {
      // Pause by removing the iframe (setting currentVideo temporarily)
      setIsPlaying(false);
    } else {
      // Resume by incrementing key to remount iframe with autoplay
      setPlayerKey(prev => prev + 1);
      setIsPlaying(true);
    }
  };

  const handleClosePlayer = () => {
    setIsPlaying(false);
    setCurrentVideo(null);
  };

  const fetchUserProfile = async () => {
    try {
      const { data, error } = await supabase
        .from('user_profiles')
        .select('username, full_name')
        .eq('user_id', user.id)
        .single();
      
      if (error) throw error;
      setUserProfile(data);
    } catch (error) {
      console.error('Error fetching user profile:', error);
    }
  };

  const fetchSessions = async () => {
    try {
      const { data, error } = await supabase
        .from('focus_sessions')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      setSessions(data || []);
    } catch (error) {
      console.error('Error fetching sessions:', error);
    }
  };

  const fetchSessionFilesData = async () => {
    if (!currentSessionId) return;
    
    try {
      const result = await getSessionFiles(currentSessionId);
      if (result.success) {
        setSessionFiles(result.data || []);
      } else {
        console.error('Error fetching session files:', result.error);
      }
    } catch (error) {
      console.error('Error fetching session files:', error);
    }
  };

  const deleteSession = async (sessionId) => {
    if (!window.confirm('Are you sure you want to delete this session?')) {
      return;
    }

    try {
      const { error } = await supabase
        .from('focus_sessions')
        .delete()
        .eq('id', sessionId);
      
      if (error) throw error;
      
      // Refresh the sessions list
      fetchSessions();
    } catch (error) {
      console.error('Error deleting session:', error);
      alert('Failed to delete session. Please try again.');
    }
  };

  const clearAllSessions = async () => {
    if (!window.confirm('Are you sure you want to delete ALL sessions? This action cannot be undone.')) {
      return;
    }

    try {
      const { error } = await supabase
        .from('focus_sessions')
        .delete()
        .eq('user_id', user.id);
      
      if (error) throw error;
      
      // Refresh the sessions list
      fetchSessions();
    } catch (error) {
      console.error('Error clearing sessions:', error);
      alert('Failed to clear sessions. Please try again.');
    }
  };

  const handleSignOut = async () => {
    try {
      setIsMobileMenuOpen(false);
      await signOut();
      navigate('/');
    } catch (error) {
      console.error('Error signing out:', error.message);
    }
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Check if there's an active session
    if (!currentSessionId) {
      alert('Please start a session before uploading files.');
      e.target.value = ''; // Reset file input
      return;
    }

    setIsUploadingFile(true);
    
    try {
      // Upload file to Supabase Storage and save metadata
      const result = await uploadSessionFile(file, currentSessionId, user.id);
      
      if (!result.success) {
        alert(`Failed to upload file: ${result.error}`);
        setIsUploadingFile(false);
        e.target.value = ''; // Reset file input
        return;
      }

      // Refresh the file list
      await fetchSessionFilesData();
      
      // Set the uploaded file for AI context
      setUploadedFile(file);
      
      // If it's a text file, analyze it
      if (file.type === 'text/plain') {
        try {
          const fileContent = await file.text();
          setIsAiTyping(true);
          
          const aiResult = await analyzeFileContent(fileContent, file.name);
          
          setIsAiTyping(false);
          
          if (aiResult.success) {
            const aiMessage = {
              id: Date.now(),
              text: aiResult.message,
              sender: 'ai',
              timestamp: new Date()
            };
            setChatMessages(prev => [...prev, aiMessage]);
          }
        } catch (error) {
          console.error('Error analyzing file:', error);
          setIsAiTyping(false);
        }
      } else {
        // For other file types, just acknowledge upload
        const aiMessage = {
          id: Date.now(),
          text: `✅ File "${file.name}" uploaded successfully! Feel free to ask me questions about it!`,
          sender: 'ai',
          timestamp: new Date()
        };
        setChatMessages(prev => [...prev, aiMessage]);
      }

      setIsUploadingFile(false);
      e.target.value = ''; // Reset file input
    } catch (error) {
      console.error('Error uploading file:', error);
      alert('An unexpected error occurred while uploading the file.');
      setIsUploadingFile(false);
      e.target.value = ''; // Reset file input
    }
  };

  const handleOpenFile = async (storagePath, fileName, fileType) => {
    try {
      const result = await openFile(storagePath, fileName, fileType);
      
      if (!result.success) {
        alert(`Failed to open file: ${result.error}`);
      }
    } catch (error) {
      console.error('Error opening file:', error);
      alert('An unexpected error occurred while opening the file.');
    }
  };

  const handleDeleteFile = async (fileId, fileName) => {
    if (!window.confirm(`Are you sure you want to delete "${fileName}"?`)) {
      return;
    }

    try {
      const result = await deleteSessionFile(fileId);
      
      if (result.success) {
        // Refresh the file list
        await fetchSessionFilesData();
        
        // Add AI message acknowledging deletion
        const aiMessage = {
          id: Date.now(),
          text: `File "${fileName}" has been deleted.`,
          sender: 'ai',
          timestamp: new Date()
        };
        setChatMessages(prev => [...prev, aiMessage]);
      } else {
        alert(`Failed to delete file: ${result.error}`);
      }
    } catch (error) {
      console.error('Error deleting file:', error);
      alert('An unexpected error occurred while deleting the file.');
    }
  };

  const handleSendMessage = async () => {
    if (!chatInput.trim() || isAiTyping) return;
    
    const userMessage = {
      id: Date.now(),
      text: chatInput,
      sender: 'user',
      timestamp: new Date()
    };
    
    setChatMessages(prev => [...prev, userMessage]);
    const currentInput = chatInput;
    setChatInput('');
    setIsAiTyping(true);
    
    try {
      // Get AI response with context
      const result = await chatWithAI(currentInput, uploadedFile, chatMessages);
      
      setIsAiTyping(false);
      
      const aiResponse = {
        id: Date.now() + 1,
        text: result.success 
          ? result.message 
          : "I'm having trouble responding right now. Please make sure your Google AI API key is configured correctly.",
        sender: 'ai',
        timestamp: new Date()
      };
      
      setChatMessages(prev => [...prev, aiResponse]);
    } catch (error) {
      console.error('Error sending message:', error);
      setIsAiTyping(false);
      
      const errorResponse = {
        id: Date.now() + 1,
        text: "Sorry, I encountered an error. Please try again.",
        sender: 'ai',
        timestamp: new Date()
      };
      
      setChatMessages(prev => [...prev, errorResponse]);
    }
  };

  const handleStartSession = () => {
    setShowNewSessionModal(true);
  };

  const handleCloseModal = () => {
    setShowNewSessionModal(false);
    setSessionName('');
    setDuration('25');
  };

  const handleDurationClick = (mins) => {
    setDuration(mins);
  };

  const handleSubmitSession = async () => {
    if (!sessionName.trim()) {
      alert('Please enter a session name');
      return;
    }

    try {
      const durationMinutes = parseInt(duration);
      const result = await startSession(sessionName, durationMinutes);
      
      if (result) {
        handleCloseModal();
        fetchSessions();
      } else {
        alert('Failed to create session. Please try again.');
      }
    } catch (error) {
      console.error('Error creating session:', error);
      alert('Failed to create session. Please try again.');
    }
  };

  const handlePauseResume = () => {
    toggleTimer();
  };

  const handleStopSession = async () => {
    await stopSession();
    fetchSessions();
  };

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };

  const toggleSidebar = () => {
    setIsSidebarCollapsed(!isSidebarCollapsed);
  };

  return (
    <div className="dashboard-layout">
      {/* Animated background blobs */}
      <div className="blob blob-1"></div>
      <div className="blob blob-2"></div>
      <div className="blob blob-3"></div>
      <div className="blob blob-4"></div>
      <div className="blob blob-5"></div>
      <div className="blob blob-6"></div>

      {/* Sidebar Toggle Button (shows when sidebar is collapsed) */}
      {isSidebarCollapsed && (
        <button 
          className="sidebar-toggle-btn" 
          onClick={toggleSidebar}
          aria-label="Show sidebar"
          title="Show sidebar"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </button>
      )}

      {/* Mobile Menu Button */}
      <button 
        className="mobile-menu-btn" 
        onClick={toggleMobileMenu}
        aria-label="Toggle menu"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={isMobileMenuOpen ? "M6 18L18 6M6 6l12 12" : "M4 6h16M4 12h16M4 18h16"} />
        </svg>
      </button>

      {/* Mobile Overlay */}
      {isMobileMenuOpen && (
        <div 
          className="mobile-overlay" 
          onClick={toggleMobileMenu}
        ></div>
      )}

      {/* Sidebar */}
      <aside className={`sidebar ${isMobileMenuOpen ? 'mobile-open' : ''} ${isSidebarCollapsed ? 'sidebar-collapsed' : ''}`}>
        <div className="sidebar-header">
          <div 
            className="logo-container" 
            onClick={toggleSidebar}
            role="button"
            tabIndex={0}
            onKeyPress={(e) => e.key === 'Enter' && toggleSidebar()}
            title={isSidebarCollapsed ? "Show sidebar" : "Hide sidebar"}
          >
            <div className="logo-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
              </svg>
            </div>
            <div className="logo-text">
              <h1 className="logo-title">Focus Hub</h1>
              <p className="logo-subtitle">Stay focused. Study smarter.</p>
            </div>
            <div className={`logo-chevron ${isSidebarCollapsed ? 'collapsed' : ''}`}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </div>
          </div>
          <button 
            className="mobile-close-btn" 
            onClick={toggleMobileMenu}
            aria-label="Close menu"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="sidebar-menu">
          <div className="menu-item">
            <svg className="menu-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span>Session History</span>
            <span className="menu-badge">{sessions.length}</span>
          </div>
        </div>

        <div className="sidebar-session-card">
          <div className="session-header">
            <div className="session-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <h3 className="session-title">Recent Sessions</h3>
          </div>
          
          {sessions.length === 0 ? (
            <div className="session-empty">
              <p className="session-empty-title">No sessions yet</p>
              <p className="session-empty-subtitle">Start your first focus session!</p>
            </div>
          ) : (
            <>
              <div className="session-list">
                {sessions.slice(0, 5).map((session) => (
                  <div key={session.id} className="session-item">
                    <div className="session-item-icon">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                    </div>
                    <div className="session-item-content">
                      <p className="session-item-name">{session.session_name}</p>
                      <p className="session-item-details">
                        {session.duration_minutes}m • {session.status === 'completed' ? '✓ Completed' : session.status === 'stopped' ? '⏸ Stopped' : '⏳ In Progress'}
                      </p>
                    </div>
                    <button 
                      className="session-delete-btn"
                      onClick={() => deleteSession(session.id)}
                      title="Delete session"
                    >
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  </div>
                ))}
              </div>
              <button className="clear-all-btn" onClick={clearAllSessions}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
                Clear All Sessions
              </button>
            </>
          )}
        </div>

        <div className="sidebar-footer">
          <div className="footer-status">
            <span className="status-dot"></span>
            <span>{isTimerRunning ? 'Focusing...' : 'Ready to focus'}</span>
          </div>
          <button className="sign-out-btn" onClick={handleSignOut}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
            Sign Out
          </button>
        </div>
      </aside>

      {/* Invisible Navbar */}
      <nav className={`invisible-navbar ${isSidebarCollapsed ? 'sidebar-hidden' : ''}`}>
        <Dock
          items={[
            {
              icon: (
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                </svg>
              ),
              label: 'Home',
              onClick: () => navigate('/dashboard'),
            },
            {
              icon: (
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4" />
                </svg>
              ),
              label: 'Archive',
              onClick: () => navigate('/archive'),
            },
            {
              icon: (
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
                </svg>
              ),
              label: 'Inbox',
              onClick: () => navigate('/inbox'),
            },
            {
              icon: isDarkMode ? (
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
                </svg>
              ) : (
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
                </svg>
              ),
              label: isDarkMode ? 'Light Mode' : 'Dark Mode',
              onClick: toggleTheme,
            },
          ]}
          magnification={60}
          distance={150}
          panelHeight={56}
          baseItemSize={44}
        />
        {userProfile && (
          <div className="user-profile-display">
            <div className="user-avatar">
              {userProfile.username.charAt(0).toUpperCase()}
            </div>
            <div className="user-info">
              <p className="user-name">{userProfile.full_name || userProfile.username}</p>
              <p className="user-username">@{userProfile.username}</p>
            </div>
          </div>
        )}
      </nav>

      {/* Main Content */}
      <main className={`main-content ${isSidebarCollapsed ? 'sidebar-collapsed' : ''}`}>
        {isRestoringSession ? (
          <div className="main-card glass-card" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '300px' }}>
            <div className="loading-spinner"></div>
          </div>
        ) : currentSessionId && timeRemaining > 0 ? (
          <>
          {/* Timer and Music Column */}
          <div className="timer-music-column">
          <div className="main-card glass-card">
            <div className="timer-container">
              <svg className="progress-ring" width="280" height="280">
                <circle
                  className="progress-ring-circle-bg"
                  stroke="rgba(5, 150, 105, 0.1)"
                  strokeWidth="12"
                  fill="transparent"
                  r="130"
                  cx="140"
                  cy="140"
                />
                <circle
                  className="progress-ring-circle"
                  stroke="url(#gradient)"
                  strokeWidth="12"
                  fill="transparent"
                  r="130"
                  cx="140"
                  cy="140"
                  strokeDasharray={`${2 * Math.PI * 130}`}
                  strokeDashoffset={`${2 * Math.PI * 130 * (1 - (timeRemaining / ((activeSession?.duration_minutes || parseInt(duration)) * 60)))}`}
                  strokeLinecap="round"
                />
                <defs>
                  <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#10b981" />
                    <stop offset="50%" stopColor="#059669" />
                    <stop offset="100%" stopColor="#047857" />
                  </linearGradient>
                </defs>
              </svg>
              <div className="timer-display">
                <h2 className="timer-text">
                  {formatTime(timeRemaining)}
                </h2>
                <p className="timer-session-name">
                  {activeSession?.session_name}
                </p>
              </div>
            </div>

            <div className="timer-controls">
              <button 
                className="control-btn pause-btn" 
                onClick={handlePauseResume}
              >
                {isTimerRunning ? (
                  <>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 9v6m4-6v6" />
                    </svg>
                    Pause
                  </>
                ) : (
                  <>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                    </svg>
                    Resume
                  </>
                )}
              </button>
              <button 
                className="control-btn stop-btn" 
                onClick={handleStopSession}
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
                Stop
              </button>
            </div>
          </div>

          {/* Music Player Card */}
          <div className="music-player-card glass-card">
            <div className="music-player-header">
              <div className="music-player-icon">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3" />
                </svg>
              </div>
              <div>
                <h3 className="music-player-title">Focus Music</h3>
                <p className="music-player-subtitle">Stay in the zone</p>
              </div>
            </div>

            {/* Search Bar */}
            <form onSubmit={handleSearchMusic} className="music-search">
              <input
                type="text"
                placeholder="Search music..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="music-search-input"
              />
              <button type="submit" className="music-search-btn">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </button>
            </form>

            {currentVideo && (
              <div className="music-player-active">
                {/* Hidden iframe for audio playback */}
                {isPlaying && (
                  <iframe
                    key={playerKey}
                    id="youtube-audio-player"
                    width="0"
                    height="0"
                    src={`https://www.youtube.com/embed/${currentVideo}?autoplay=1&controls=0&modestbranding=1&rel=0&enablejsapi=1`}
                    title="YouTube Audio Player"
                    frameBorder="0"
                    allow="autoplay; encrypted-media"
                    style={{ display: 'none' }}
                  ></iframe>
                )}

                {/* Now Playing Display */}
                <div className="now-playing">
                  <div className="now-playing-icon">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" className="music-wave">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19V6l12-3v13" />
                    </svg>
                  </div>
                  <div className="now-playing-info">
                    <p className="now-playing-label">Now Playing</p>
                    <p className="now-playing-title">
                      {musicVideos.find(v => (v.id.videoId || v.id) === currentVideo)?.snippet.title || 'Focus Music'}
                    </p>
                  </div>
                </div>

                {/* Music Controls */}
                <div className="music-controls">
                  <button className="music-control-btn" onClick={handleTogglePlay}>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                      {isPlaying ? (
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 9v6m4-6v6" />
                      ) : (
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                      )}
                    </svg>
                  </button>
                  <button className="music-control-btn" onClick={handleClosePlayer}>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
              </div>
            )}

            {/* Music List */}
            <div className="music-list">
              {isLoadingMusic ? (
                <div className="music-loading">
                  <p>Loading music...</p>
                </div>
              ) : musicError ? (
                <div className="music-error">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                  </svg>
                  <p className="music-error-title">{musicError}</p>
                  <p className="music-error-subtitle">
                    {musicError.includes('not configured') ? (
                      <>Add YouTube API key to .env file</>
                    ) : musicError.includes('restricted') ? (
                      <>Check API key restrictions in Google Cloud Console</>
                    ) : (
                      <>Please try again later</>
                    )}
                  </p>
                </div>
              ) : musicVideos.length === 0 ? (
                <div className="music-empty">
                  <p>Search for focus music</p>
                </div>
              ) : (
                musicVideos.slice(0, 5).map((video, index) => {
                  const videoId = video.id.videoId || video.id;
                  const thumbnail = video.snippet.thumbnails.default.url;
                  const title = video.snippet.title;

                  return (
                    <div key={videoId || index} className="music-item" onClick={() => handlePlayVideo(video)}>
                      <img src={thumbnail} alt={title} className="music-thumbnail" />
                      <div className="music-info">
                        <p className="music-name">{title.substring(0, 40)}{title.length > 40 ? '...' : ''}</p>
                        <p className="music-artist">{video.snippet.channelTitle}</p>
                      </div>
                      <button className="music-play-btn">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                      </button>
                    </div>
                  );
                })
              )}
            </div>
          </div>
          </div>
          
          {/* AI Study Assistant Card */}
          <div className="ai-assistant-card glass-card">
            <div className="ai-assistant-header">
              <div className="ai-header-left">
                <div className="ai-icon">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                  </svg>
                </div>
                <div>
                  <h3 className="ai-title">Need A Hand?</h3>
                  <p className="ai-subtitle">Upload materials & chat with AI</p>
                </div>
              </div>
            </div>

            <div className="ai-content">
              {/* File Upload Section */}
              <div className="file-upload-section">
                <label htmlFor="file-upload" className={`file-upload-label ${isUploadingFile ? 'uploading' : ''}`}>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                  </svg>
                  <span>{isUploadingFile ? 'Uploading...' : 'Upload Study Materials'}</span>
                  <input 
                    id="file-upload" 
                    type="file" 
                    onChange={handleFileUpload}
                    accept=".pdf,.doc,.docx,.txt,.jpg,.jpeg,.png,.gif,.mp4,.mp3"
                    style={{ display: 'none' }}
                    disabled={isUploadingFile}
                  />
                </label>
              </div>

              {/* Uploaded Files List */}
              {sessionFiles.length > 0 && (
                <div className="uploaded-files-section">
                  <h4 className="uploaded-files-title">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                    Uploaded Files ({sessionFiles.length})
                  </h4>
                  <div className="uploaded-files-list">
                    {sessionFiles.map((file) => (
                      <div key={file.id} className="uploaded-file-item">
                        <div className="file-icon-container">
                          {getFileIcon(file.file_type) === 'image' && (
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                            </svg>
                          )}
                          {getFileIcon(file.file_type) === 'pdf' && (
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                            </svg>
                          )}
                          {getFileIcon(file.file_type) === 'document' && (
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                            </svg>
                          )}
                          {!['image', 'pdf', 'document'].includes(getFileIcon(file.file_type)) && (
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                            </svg>
                          )}
                        </div>
                        <div className="file-info">
                          <p className="file-name" title={file.file_name}>{file.file_name}</p>
                          <p className="file-meta">{formatFileSize(file.file_size)}</p>
                        </div>
                        <div className="file-actions" style={{ display: 'flex', gap: '0.5rem', marginLeft: 'auto' }}>
                          <button 
                            className="file-open-btn"
                            onClick={() => handleOpenFile(file.storage_path, file.file_name, file.file_type)}
                            title="Open file"
                            style={{
                              width: '40px',
                              height: '40px',
                              background: '#10b981',
                              border: '3px solid #059669',
                              borderRadius: '10px',
                              cursor: 'pointer',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              boxShadow: '0 4px 12px rgba(16, 185, 129, 0.6)'
                            }}
                          >
                            <svg viewBox="0 0 24 24" fill="none" stroke="white" style={{ width: '20px', height: '20px' }}>
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                            </svg>
                          </button>
                          <button 
                            className="file-delete-btn"
                            onClick={() => handleDeleteFile(file.id, file.file_name)}
                            title="Delete file"
                            style={{
                              width: '40px',
                              height: '40px',
                              background: '#ef4444',
                              border: '3px solid #dc2626',
                              borderRadius: '10px',
                              cursor: 'pointer',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              boxShadow: '0 4px 12px rgba(239, 68, 68, 0.6)'
                            }}
                          >
                            <svg viewBox="0 0 24 24" fill="none" stroke="white" style={{ width: '20px', height: '20px' }}>
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Chat Section */}
              <div className="chat-section">
                <div className="chat-messages">
                  {chatMessages.length === 0 ? (
                    <div className="chat-empty">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                      </svg>
                      <p>Start a conversation with AI</p>
                    </div>
                  ) : (
                    <>
                      {chatMessages.map((message) => (
                        <div key={message.id} className={`chat-message ${message.sender}`}>
                          <div className="message-bubble">
                            {message.text}
                          </div>
                        </div>
                      ))}
                      {isAiTyping && (
                        <div className="chat-message ai">
                          <div className="message-bubble typing-indicator">
                            <span></span>
                            <span></span>
                            <span></span>
                          </div>
                        </div>
                      )}
                    </>
                  )}
                </div>

                <div className="chat-input-container">
                  <input
                    type="text"
                    className="chat-input"
                    placeholder={isAiTyping ? "AI is typing..." : "Ask AI about your study materials..."}
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && !isAiTyping && handleSendMessage()}
                    disabled={isAiTyping}
                  />
                  <button 
                    className="send-btn" 
                    onClick={handleSendMessage}
                    disabled={isAiTyping || !chatInput.trim()}
                  >
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                    </svg>
                  </button>
                </div>
              </div>
            </div>
          </div>
          </>
        ) : (
          <div className="main-card glass-card">
            <div className="main-icon-container">
              <div className="main-icon glass-icon">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
            </div>

            <h2 className="main-title">Ready to Focus?</h2>
            <p className="main-subtitle">
              Start a new session to boost your productivity<br />and track your progress.
            </p>

            <button className="start-session-btn glass-button" onClick={handleStartSession}>
              <svg className="btn-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              Start New Session
            </button>
          </div>
        )}
      </main>

      {/* New Session Modal */}
      {showNewSessionModal && (
        <div className="modal-overlay" onClick={handleCloseModal}>
          <div className="modal-content glass-modal" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={handleCloseModal}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>

            <div className="modal-icon-container">
              <div className="modal-icon">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
            </div>

            <h2 className="modal-title">New Focus Session</h2>
            <p className="modal-subtitle">Set up your session details</p>

            <div className="modal-form">
              <div className="form-field">
                <label>
                  <svg className="field-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                  </svg>
                  Session Name
                </label>
                <input
                  type="text"
                  placeholder="e.g., Deep Work, Study Math"
                  value={sessionName}
                  onChange={(e) => setSessionName(e.target.value)}
                />
              </div>

              <div className="form-field">
                <label>
                  <svg className="field-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  Duration (minutes)
                </label>
                <input
                  type="number"
                  placeholder="25"
                  value={duration}
                  onChange={(e) => setDuration(e.target.value)}
                />
              </div>

              <div className="duration-presets">
                {['15', '25', '45', '60'].map((mins) => (
                  <button
                    key={mins}
                    className={`preset-btn ${duration === mins ? 'active' : ''}`}
                    onClick={() => handleDurationClick(mins)}
                  >
                    {mins}m
                  </button>
                ))}
              </div>

              <button className="modal-submit-btn" onClick={handleSubmitSession}>
                <svg className="btn-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                Start Session
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
