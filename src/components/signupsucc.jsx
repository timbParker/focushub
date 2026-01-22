import React from 'react';
import { useNavigate } from 'react-router-dom';
import './AuthCard.css';
import { useAuth } from '../context/authcontext';

const SignupSucc = ({ userName, onContinue, onBackToLogin }) => {
  const navigate = useNavigate();
  const { signOut } = useAuth();

  const handleSignOut = async () => {
    try {
      await signOut();
      navigate('/');
    } catch (error) {
      console.error('Sign out error:', error);
    }
  };
  return (
    <div className="auth-wrapper">
      {/* Background blobs */}
      <div className="blob blob-1"></div>
      <div className="blob blob-2"></div>
      <div className="blob blob-3"></div>
      <div className="blob blob-4"></div>
      
      {/* Accent circles */}
      <div className="accent accent-1"></div>
      <div className="accent accent-2"></div>
      <div className="accent accent-3"></div>
      
      {/* Glass card */}
      <div className="auth-card">
        {/* Success Icon */}
        <div className="card-header">
          <div className="success-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path 
                strokeLinecap="round" 
                strokeLinejoin="round" 
                strokeWidth={2} 
                d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" 
              />
            </svg>
          </div>
          <h1 className="brand-title">Focus Hub</h1>
          <h2 className="card-title">Account Created!</h2>
          <p className="card-subtitle">
            {userName ? `Welcome, ${userName}!` : 'Your account has been successfully created.'}
          </p>
        </div>

        {/* Success Message */}
        <div className="success-content">
          <p className="success-message">
            You're all set! Start your journey to better focus and productivity.
          </p>
          
          <div className="success-actions">
            <button 
              type="button" 
              className="submit-button"
              onClick={onContinue}
            >
              Get Started
            </button>
            
            <button 
              type="button" 
              className="link-button"
              onClick={onBackToLogin}
              style={{ marginTop: '1rem' }}
            >
              Back to Login
            </button>
            
            <button 
              type="button" 
              className="link-button"
              onClick={handleSignOut}
              style={{ marginTop: '0.5rem' }}
            >
              Sign Out
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SignupSucc;
