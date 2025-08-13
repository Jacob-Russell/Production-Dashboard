import React, { useState, useEffect } from 'react';
import '../styles/login.css';
import AuthService from '../AuthService.js';

function Login({ onLogin }) {
  // State to hold username
  const [username, setUsername] = useState('');
  // State to hold password
  const [password, setPassword] = useState('');
  // State to manage loading state
  const [isLoading, setIsLoading] = useState(false);
  // State to hold error messages
  const [error, setError] = useState('');
  // States to manage logo and text loading
  const [logoLoaded, setLogoLoaded] = useState(false);
  const [textLoaded, setTextLoaded] = useState(false);
  // State to hold current login tip
  const [currentTip, setCurrentTip] = useState('');

  // Array of random login page tips!
  // This can be expanded with more tips as needed
  const loginTips = [
    'To log in, enter your username and password.',
    'Click "Open Additional Info" and then select a row by clicking. This will show data in the Additional Info side panel.',
    'You can pause the data refresh timer at any time using the "Pause" button.',
    'Editing a cell automatically pauses the refresh timer!',
    'To edit a cell, click on it and type your changes. Press "Enter" to save.',
    'To cancel editing a cell, click away or press "Escape".',
    'While editing a cell, you will see a loading spinner showing unsaved changes.',
    'Hovering over a comment will show the full comment text.',
    'Some columns have dropdown menus for searching. Click the dropdown to see all options.',
    'You can use the search bars at the tops of columns to find specific data quickly.',
    'On the left of every row, you can click a dropdown arrow to show the row\'s assembly and material sequence information.',
    'If you are not seeing the right data, try clearing your search filters at the top of the page.',
    'To clear all search filters quickly, hover over any column header, hit the 3-dot dropdown, and click the "Clear All Filters" button.',
    'Hover over a column to see 3 dots. Clicking them will open the column settings dropdown.',
    'To hide a column, click the 3 dots on the column header and hit "Hide Column".',
    'To resize a column, grab near the edge of the header and drag.',
    'To reset ALL widths quickly, click the 3 dots on any column header and hit "Reset All Widths".',
    'To reset a width quickly, click the 3 dots on that column header and hit "Reset Width".',
    'For column visibility settings, click the 3 dots on any column header and select "Manage Columns".',
    'To reorder columns, hover over the column header. Click and drag the column to a new position.',
    'In the Manage Columns menu, you can choose to show or hide any column.',
    'You can drag the Manage Columns menu to any position on the screen.',
    'Hit "Logout" at any time to end your session.',
    'At the bottom of the page, there are paging controls. These let you switch between records.',
    'You can search for multiple values at once using the search bars.',
    'Want to see more records at once? In the bottom right, select your "Rows per Page" preference.',
  ];

  const getRandomTip = () => {
    return loginTips[Math.floor(Math.random() * loginTips.length)];
  };

  // useEffect to select a random tip once when component mounts
  useEffect(() => {
    // Select a random tip only once when component mounts
    setCurrentTip(getRandomTip());
  }, []); // Empty dependency array ensures this runs only once

  // Initialize the AuthService on component mount
  // This ensures the server public key is fetched before any login attempts
  useEffect(() => {
    AuthService.initialize().catch(err => {
      setError('Failed to initialize secure connection');
    });
  }, []);

  // Handle login form submission
  // This function encrypts the password and sends the login request
  const handleLogin = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    if (!username) {
      setError('Username is required.');
      setIsLoading(false);
      return;
    }

    if (!password) {
      setError('Password is required.');
      setIsLoading(false);
      return;
    }

    try {
      // Use the AuthService for secure login
      // This is in AuthService.js
      // It handles encryption and API communication
      const data = await AuthService.login(username, password);

      if (!data.success) {
        setError(data.message || 'Login failed');
        setIsLoading(false);
        return;
      }

      // Just pass username to parent for UI display
      onLogin(data.username);

    } catch (error) {
      console.error('Login error:', error);
      setError('Authentication error: ' + (error.message || 'Please try again later.'));
      setIsLoading(false);
    }
  };

  // Handle logo and text loading
  useEffect(() => {
    if (logoLoaded) {
      const timer = setTimeout(() => {
        setTextLoaded(true);
      }, 0); // Can add slight delay for staggered effect
      return () => clearTimeout(timer);
    }
  }, [logoLoaded]);

  return (
    <div className="login-wrapper">
      <div className="login-content">
        <div className="logo-container">
        </div>
        <h1 style={{ userSelect: 'none', cursor: 'default', color: '#fff' }}>Welcome to the Login Page</h1>
        <div className="login-box">
          <form className="login-form" onSubmit={handleLogin}>
            <h3 style={{ userSelect: 'none', cursor: 'default' }}>Log In</h3>
            {error && <div className="login-error" style={{userSelect: 'none', cursor: 'default'}}>{error}</div>}
            <input // enter username here
              type="text"
              placeholder="Username"
              value={username}
              onChange={e => setUsername(e.target.value)}
              disabled={isLoading}
            />
            <input // enter password here
              type="password"
              placeholder="Password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              disabled={isLoading}
            />
            <button // submit for log in attempt
              type="submit"
              style={{ cursor: 'pointer', userSelect: 'none' }}
              disabled={isLoading}
            >
              {isLoading ? 'Authorizing...' : 'Log in'}
            </button>
          </form>
        </div>
        <h3 style={{ userSelect: 'none', cursor: 'default', color: '#fff' }}>Any username or password will allow you to login to the Demo</h3>

        <div className="tips-container">
          <span
            style={{ cursor: 'pointer', userSelect: 'none' }}
            onClick={() => {
              setCurrentTip(getRandomTip());
            }}
          >
            {currentTip && <>{currentTip}</>}
          </span>
        </div>
        <div className="version-number" style={{ fontFamily: 'monospace', userSelect: 'none', cursor: 'default', position: 'absolute', bottom: '5px', fontSize: '12px', color: '#ccc', right: '10px' }}>
          v{localStorage.getItem('appVersion') || 'unknown'}
        </div>
      </div>
    </div>
  );
}

export default Login;