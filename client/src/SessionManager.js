import React, { createContext, useState, useEffect, useRef } from 'react';
import AlarmIcon from '@mui/icons-material/Alarm';

export const SessionManagerContext = createContext();

export function SessionManagerProvider({ children, setIsAuthenticated, setUsername }) {
  const [signOutWarning, setSignOutWarning] = useState(false);
  const [sessionExpiry, setSessionExpiry] = useState(null);
  const timerRef = useRef(null);

  // Initial session check on mount only
  useEffect(() => {
    const initialSessionCheck = async () => {
      try {
        const response = await fetch('/api/check-session', { credentials: 'include' });
        const data = await response.json();
        
        if (!data.authenticated) {
          handleLogout();
          return;
        }
        
        if (data.expiresAt) {
          // Store the expiration time
          setSessionExpiry(new Date(data.expiresAt).getTime());
        }
      } catch (error) {
        console.error('Error checking session:', error);
        handleLogout();
      }
    };
    
    initialSessionCheck();
    
    // Cleanup timer on unmount
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);
  

  const checkTimeRemaining = () => {
      const now = Date.now();
      const timeLeft = Math.max(0, Math.floor((sessionExpiry - now) / 1000));
      
      if (timeLeft <= 300 && timeLeft > 0) {
        // Show warning when less than 5 minutes remain
        setSignOutWarning(true);
      } else if (timeLeft <= 0) {
        // Session expired
        setSignOutWarning(false);
        handleLogout();
      } else {
        setSignOutWarning(false);
      }
    };
  // Client-side timer to check expiry without API calls
  useEffect(() => {
    if (!sessionExpiry) return;
    
    // Initial check
    checkTimeRemaining();

    timerRef.current = setInterval(checkTimeRemaining, 30000); // check every 30 seconds

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [sessionExpiry]);

  const handleLogout = async () => {
    try {
      await fetch('/api/logout', { method: 'POST', credentials: 'include' });
    } catch (error) {
      console.log('Logout attempt failed (session may already be expired):', error);
    } finally {
      if (setIsAuthenticated) setIsAuthenticated(false);
      if (setUsername) setUsername('');
      setSessionExpiry(null);
    }
  };

  const handleStayLoggedIn = async () => {
    try {
      const response = await fetch('/api/extend-session', { 
        method: 'POST', 
        credentials: 'include' 
      });
      
      if (response.ok) {
        const data = await response.json();
        if (data.expiresAt) {
          // Update the local expiry time after extension
          setSessionExpiry(new Date(data.expiresAt).getTime());
          checkTimeRemaining();
        }
        setSignOutWarning(false);
        console.log('Session extended successfully');
      } else {
        handleLogout();
      }
    } catch (error) {
      console.error('Error extending session:', error);
      handleLogout();
    }
  };

  return (
    <SessionManagerContext.Provider value={{
      signOutWarning,
      handleStayLoggedIn,
      handleLogout
    }}>
      {signOutWarning && (
        <div style={{ position: 'fixed', zIndex: 9999, top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0, 0, 0, 0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', backdropFilter: 'blur(4px)', animation: 'fadeIn 0.3s ease-out' }}>
          <div style={{ background: 'rgba(255, 255, 255, 0.95)', borderRadius: '12px', padding: '2rem', maxWidth: '450px', width: '90%', boxShadow: '0 20px 50px rgba(0, 0, 0, 0.3)', border: '1px solid rgba(255, 255, 255, 0.3)', textAlign: 'center', color: '#333', animation: 'slideIn 0.3s ease-out' }}>
            <AlarmIcon style={{ fontSize: '2.5rem', marginBottom: '1rem', color: '#707070' }} />
            <h2 style={{ margin: '0 0 1rem 0', fontSize: '1.5rem', fontWeight: '600', color: '#2c3e50' }}> Session Expiring Soon </h2>
            <p style={{ margin: '0 0 2rem 0', fontSize: '1rem', lineHeight: '1.5', color: '#555' }}> Your session will expire in less than 5 minutes. Would you like to stay signed in? </p>
            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
              <button style={{ fontSize: '1rem', fontWeight: '600', padding: '12px 24px', border: 'none', borderRadius: '8px', background: '#27ae60', color: 'white', cursor: 'pointer', transition: 'all 0.2s ease', boxShadow: '0 4px 12px rgba(39, 174, 96, 0.3)', minWidth: '140px' }}
                onMouseEnter={e => { e.target.style.background = '#219a52'; e.target.style.transform = 'translateY(-2px)'; e.target.style.boxShadow = '0 6px 16px rgba(39, 174, 96, 0.4)'; }}
                onMouseLeave={e => { e.target.style.background = '#27ae60'; e.target.style.transform = 'translateY(0)'; e.target.style.boxShadow = '0 4px 12px rgba(39, 174, 96, 0.3)'; }}
                onClick={handleStayLoggedIn}
              >Stay Signed In</button>
              <button style={{ fontSize: '1rem', fontWeight: '600', padding: '12px 24px', border: '2px solid #e74c3c', borderRadius: '8px', background: 'transparent', color: '#e74c3c', cursor: 'pointer', transition: 'all 0.2s ease', minWidth: '140px' }}
                onMouseEnter={e => { e.target.style.background = '#e74c3c'; e.target.style.color = 'white'; e.target.style.transform = 'translateY(-2px)'; e.target.style.boxShadow = '0 6px 16px rgba(231, 76, 60, 0.3)'; }}
                onMouseLeave={e => { e.target.style.background = 'transparent'; e.target.style.color = '#e74c3c'; e.target.style.transform = 'translateY(0)'; e.target.style.boxShadow = 'none'; }}
                onClick={handleLogout}
              >Sign Out</button>
            </div>
          </div>
        </div>
      )}
      {children}
    </SessionManagerContext.Provider>
  );
}