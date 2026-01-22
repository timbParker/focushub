import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/authcontext';
import { useTheme } from '../context/ThemeContext';
import { supabase } from '../supabaseClient';
import TimerIndicator from './TimerIndicator';
import './inbox.css';

const Inbox = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { isDarkMode, toggleTheme } = useTheme();
  const [connectedService, setConnectedService] = useState(null);
  const [emails, setEmails] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedEmail, setSelectedEmail] = useState(null);

  useEffect(() => {
    if (user) {
      checkConnectedService();
    }
  }, [user]);

  const checkConnectedService = async () => {
    try {
      setIsLoading(true);
      // Check if user has connected an email service
      const { data, error } = await supabase
        .from('email_connections')
        .select('*')
        .eq('user_id', user.id)
        .single();

      if (data && !error) {
        setConnectedService(data.service);
        // In a real implementation, you would fetch emails here
        // For now, we'll show mock data
        setEmails([]);
      }
    } catch (error) {
      console.error('Error checking email connection:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleConnectGoogle = () => {
    // Google OAuth implementation
    // In production, this would redirect to Google OAuth
    alert('Google OAuth integration coming soon!\n\nTo implement:\n1. Set up Google Cloud Console project\n2. Enable Gmail API\n3. Configure OAuth consent screen\n4. Add OAuth credentials');
  };

  const handleConnectOutlook = () => {
    // Microsoft OAuth implementation
    // In production, this would redirect to Microsoft OAuth
    alert('Microsoft Outlook integration coming soon!\n\nTo implement:\n1. Register app in Azure Portal\n2. Configure Microsoft Graph API permissions\n3. Set up OAuth 2.0 flow');
  };

  const handleConnectYahoo = () => {
    // Yahoo OAuth implementation
    // In production, this would redirect to Yahoo OAuth
    alert('Yahoo Mail integration coming soon!\n\nTo implement:\n1. Create Yahoo Developer app\n2. Configure OAuth credentials\n3. Set up mail API access');
  };

  const handleDisconnect = async () => {
    if (window.confirm('Are you sure you want to disconnect your email account?')) {
      try {
        await supabase
          .from('email_connections')
          .delete()
          .eq('user_id', user.id);
        
        setConnectedService(null);
        setEmails([]);
      } catch (error) {
        console.error('Error disconnecting:', error);
      }
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diff = now - date;
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));

    if (days === 0) {
      return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
    } else if (days === 1) {
      return 'Yesterday';
    } else if (days < 7) {
      return date.toLocaleDateString('en-US', { weekday: 'short' });
    } else {
      return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    }
  };

  return (
    <div className="inbox-layout">
      {/* Timer Indicator */}
      <TimerIndicator />

      {/* Background blobs */}
      <div className="blob blob-1"></div>
      <div className="blob blob-2"></div>
      <div className="blob blob-3"></div>

      {/* Header */}
      <header className="inbox-header">
        <div className="header-top-row">
          <button className="back-btn" onClick={() => navigate('/login-success')}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            Back to Dashboard
          </button>
          
          <button className="theme-toggle-btn" onClick={toggleTheme} title={isDarkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}>
            {isDarkMode ? (
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
              </svg>
            )}
          </button>
        </div>
        
        <div className="header-content">
          <div className="header-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
            </svg>
          </div>
          <div>
            <h1 className="header-title">Email Inbox</h1>
            <p className="header-subtitle">
              {connectedService 
                ? `Connected to ${connectedService.charAt(0).toUpperCase() + connectedService.slice(1)}`
                : 'Connect your email to stay focused'}
            </p>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="inbox-content">
        {isLoading ? (
          <div className="loading-state glass-card">
            <div className="loading-spinner"></div>
            <p>Loading...</p>
          </div>
        ) : !connectedService ? (
          /* Connect Email Services */
          <div className="connect-services">
            <div className="connect-card glass-card">
              <div className="connect-icon">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
              </div>
              <h2 className="connect-title">Connect Your Email</h2>
              <p className="connect-subtitle">
                Link your email account to view and manage your inbox without leaving FocusHub. 
                Stay productive by keeping everything in one place.
              </p>

              <div className="service-buttons">
                {/* Google Button */}
                <button className="service-btn google-btn" onClick={handleConnectGoogle}>
                  <div className="service-icon">
                    <svg viewBox="0 0 24 24" fill="currentColor">
                      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
                    </svg>
                  </div>
                  <div className="service-info">
                    <span className="service-name">Google</span>
                    <span className="service-desc">Gmail & Google Workspace</span>
                  </div>
                  <svg className="service-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </button>

                {/* Outlook Button */}
                <button className="service-btn outlook-btn" onClick={handleConnectOutlook}>
                  <div className="service-icon">
                    <svg viewBox="0 0 24 24" fill="currentColor">
                      <path d="M24 7.387v10.478c0 .23-.08.424-.238.576-.158.154-.352.23-.58.23h-8.547v-6.959l1.6 1.229c.102.086.227.129.377.129.148 0 .273-.043.375-.129l6.633-5.088c.078-.047.166-.086.266-.117.1-.03.184-.045.254-.045.195 0 .357.068.488.205.13.136.195.3.195.488v-.002.005z" fill="#0072C6"/>
                      <path d="M15.072 10.688L24 4.264v-.876c0-.227-.086-.422-.258-.586-.172-.164-.375-.246-.61-.246H14.64l-6.87 5.266 7.302 2.866z" fill="#0072C6"/>
                      <path d="M0 6.109v11.648c0 .445.156.826.469 1.141.313.316.695.473 1.148.473h6.891V5.49H1.617c-.453 0-.835.158-1.148.473C.156 6.278 0 6.659 0 7.104v-.995z" fill="#0072C6"/>
                      <path d="M8.508 19.371V5.49l6.132 2.408v13.473H9.656c-.453 0-.836-.156-1.148-.469-.313-.313-.469-.695-.469-1.148v-.383z" fill="#0072C6"/>
                      <path d="M4.254 16.012c1.406 0 2.543-1.367 2.543-3.055 0-1.687-1.137-3.054-2.543-3.054-1.404 0-2.543 1.367-2.543 3.054 0 1.688 1.139 3.055 2.543 3.055z" fill="white"/>
                    </svg>
                  </div>
                  <div className="service-info">
                    <span className="service-name">Outlook</span>
                    <span className="service-desc">Microsoft 365 & Outlook.com</span>
                  </div>
                  <svg className="service-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </button>

                {/* Yahoo Button */}
                <button className="service-btn yahoo-btn" onClick={handleConnectYahoo}>
                  <div className="service-icon">
                    <svg viewBox="0 0 24 24" fill="currentColor">
                      <path d="M12.736 0L8.32 8.997l-4.416-8.997H0l6.211 12.239v11.761h4.219V12.239L16.64 0h-3.904zm7.36 0l-2.855 5.855L14.386 0h-3.904l4.855 9.926V24h4.219V9.926L24.411 0h-4.315z" fill="#6001D2"/>
                    </svg>
                  </div>
                  <div className="service-info">
                    <span className="service-name">Yahoo</span>
                    <span className="service-desc">Yahoo Mail</span>
                  </div>
                  <svg className="service-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </button>
              </div>

              <div className="connect-footer">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
                <p>Your data is secure. We only request read access to display your emails.</p>
              </div>
            </div>
          </div>
        ) : (
          /* Email List View */
          <div className="email-container">
            <div className="email-sidebar glass-card">
              <div className="email-folders">
                <button className="folder-btn active">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
                  </svg>
                  <span>Inbox</span>
                  <span className="folder-count">0</span>
                </button>
                <button className="folder-btn">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
                  </svg>
                  <span>Starred</span>
                </button>
                <button className="folder-btn">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                  </svg>
                  <span>Sent</span>
                </button>
                <button className="folder-btn">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                  <span>Trash</span>
                </button>
              </div>

              <div className="email-actions">
                <button className="disconnect-btn" onClick={handleDisconnect}>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                  </svg>
                  Disconnect Account
                </button>
              </div>
            </div>

            <div className="email-list glass-card">
              {emails.length === 0 ? (
                <div className="empty-inbox">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                  <h3>Your inbox is empty</h3>
                  <p>New emails will appear here</p>
                </div>
              ) : (
                emails.map((email) => (
                  <div 
                    key={email.id} 
                    className={`email-item ${!email.read ? 'unread' : ''} ${selectedEmail?.id === email.id ? 'selected' : ''}`}
                    onClick={() => setSelectedEmail(email)}
                  >
                    <div className="email-sender">
                      <div className="sender-avatar">
                        {email.from.charAt(0).toUpperCase()}
                      </div>
                      <div className="sender-info">
                        <span className="sender-name">{email.from}</span>
                        <span className="email-date">{formatDate(email.date)}</span>
                      </div>
                    </div>
                    <div className="email-preview">
                      <span className="email-subject">{email.subject}</span>
                      <span className="email-snippet">{email.snippet}</span>
                    </div>
                  </div>
                ))
              )}
            </div>

            {selectedEmail && (
              <div className="email-detail glass-card">
                <div className="email-detail-header">
                  <h2>{selectedEmail.subject}</h2>
                  <button className="close-detail" onClick={() => setSelectedEmail(null)}>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
                <div className="email-detail-meta">
                  <span className="from">From: {selectedEmail.from}</span>
                  <span className="date">{formatDate(selectedEmail.date)}</span>
                </div>
                <div className="email-detail-body">
                  {selectedEmail.body}
                </div>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
};

export default Inbox;
