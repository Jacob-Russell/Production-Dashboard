import React, { useContext, useState } from 'react';
import { TimerContext } from '../TimerContext';
import { IconButton, Menu, Button, Box, Typography, MenuItem, Tooltip } from '@mui/material';
import Help from '@mui/icons-material/Help';
import CopyContent from '@mui/icons-material/ContentCopy';
import { exportToExcel } from '../utils/exportToExcel.js'; // Import the export function
import MenuIcon from '@mui/icons-material/Menu';
import PlayArrow from '@mui/icons-material/PlayArrow';
import Pause from '@mui/icons-material/Pause';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';
import PestControl from '@mui/icons-material/PestControl';
import FileDownload from '@mui/icons-material/FileDownload';
import Logout from '@mui/icons-material/Logout';

// Had to import to stop it from flickering on refresh

// Navbar component for the Production Dashboard application.
export default function Navbar({ toggleHiddenStatus, hiddenStatus, setIsLoggedIn, username, handleLogout, prodDashData, isLoadingProdDash }) {

  const { isPaused, setIsPaused, timerDisplay } = useContext(TimerContext);

  // State for bug/help menu
  const [helpAnchorEl, setHelpAnchorEl] = useState(null);
  const helpMenuOpen = Boolean(helpAnchorEl);

  // State for actions (more) menu
  const [actionsAnchorEl, setActionsAnchorEl] = useState(null);
  const actionsMenuOpen = Boolean(actionsAnchorEl);

  return (
    <div className="NavBar">
      <h1 style={{ display: 'inline-block', userSelect: 'none' }}>Production Dashboard</h1>
      <div className="navbar-timer-container" >
        <span style={{ userSelect: 'none' }} className="navbar-timer">  Refresh in: </span>
        <span style={{ userSelect: 'none', marginRight: '16px' }} className="navbar-timer">{timerDisplay}</span>
        <Tooltip title={isPaused ? 'Resume' : 'Pause'}>
          <button
            className={`navbar-timer-btn${isPaused ? ' paused' : ''}`}
            onClick={() => setIsPaused(prev => !prev)}
            style={{ display: 'flex', alignItems: 'center', gap: 4 }}
          >
            {isPaused ? (
              <PlayArrow style={{ fontSize: 20 }} />
            ) : (
              <Pause style={{ fontSize: 20 }} />
            )}
          </button>
        </Tooltip>
      </div>
      {/* More Actions Dropdown */}
      <div className='navbar-login-container'>
        <span style={{ userSelect: 'none' }} className='navbar-login-status'>
          Logged in as: <strong style={{ color: 'white', marginLeft: '8px' }}>{username}</strong>
        </span>
        <IconButton
          aria-label="more actions"
          onClick={e => setActionsAnchorEl(e.currentTarget)}
          sx={{ ml: 1 }}
        >
          <MenuIcon style={{ color: 'white' }} />
        </IconButton>
        <Menu
          anchorEl={actionsAnchorEl}
          open={actionsMenuOpen}
          onClose={() => setActionsAnchorEl(null)}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
          transformOrigin={{ vertical: 'top', horizontal: 'right' }}
          PaperProps={{
            sx: { minWidth: 180, borderRadius: 2 }
          }}
        >
          <MenuItem
            onClick={() => {
              toggleHiddenStatus();
              setActionsAnchorEl(null);
            }}
          >
            {hiddenStatus ? (
              <>{<Visibility className='menu-icons' style={{ marginRight: '8px' }} />} Show Row Info</>
            ) : (
              <>{<VisibilityOff className='menu-icons' style={{ marginRight: '8px' }} />} Hide Row Info</>
            )}
          </MenuItem>
          <MenuItem
            disabled={isLoadingProdDash.status}
            onClick={() => {
              exportToExcel(prodDashData);
              setActionsAnchorEl(null);
            }}
          >
            <FileDownload className='menu-icons' style={{ marginRight: '8px' }} />
            Download .xlsx
          </MenuItem>
          <MenuItem
            onClick={e => {
              setHelpAnchorEl(actionsAnchorEl);
              setActionsAnchorEl(null);
            }}
          >
            <PestControl className='menu-icons' style={{ marginRight: '8px' }} />
            Report an Issue
          </MenuItem>
          <MenuItem
            onClick={() => {
              setIsLoggedIn(false);
              handleLogout();
              setActionsAnchorEl(null);
            }}
          >
            <Logout className='menu-icons' style={{ marginRight: '8px' }} />
            Logout
          </MenuItem>
        </Menu>
        <Menu
          anchorEl={helpAnchorEl}
          open={helpMenuOpen}
          onClose={() => setHelpAnchorEl(null)}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
          transformOrigin={{ vertical: 'top', horizontal: 'right' }}
          PaperProps={{
            sx: { minWidth: 100, p: 2, borderRadius: 2 }
          }}
        >
          <Box display="flex" flexDirection="column" alignItems="center" gap={2}>
            <h1 style={{ fontSize: '1.2rem', margin: 0, textAlign: 'center', userSelect: 'none' }} >
              Report a Bug
            </h1>
            <span style={{ userSelect: 'none' }}>
              Found something that isn't working right?
            </span>
            <span style={{ userSelect: 'none' }}>
              Please copy the version number below into your report.
            </span>
            <Box display="flex" flexDirection="row" alignItems="center" gap={1}>
              <Typography
                variant="caption"
                sx={{
                  color: 'text.secondary',
                  opacity: 0.7,
                  fontFamily: 'monospace',
                  border: '1px solid #ccc',
                  padding: '10px',
                }}
              >
                Version {localStorage.getItem('appVersion') || 'unknown'}
              </Typography>
              <IconButton
                variant="contained"
                color='primary'
                fullWidth
                sx={{ mt: 1 }}
                onClick={() => {
                  const copiedText = "Version " + (localStorage.getItem('appVersion') || 'unknown');
                  navigator.clipboard.writeText(copiedText);
                }}
              >
                <CopyContent className='menu-icons' />
              </IconButton>
            </Box>
            <Button
              variant="contained"
              color='primary'
              fullWidth
              sx={{ mt: 1 }}
              onClick={() => {
                window.open('https://www.google.com/search?q=Your%20bug%20report%20site%20goes%20here!');
                setHelpAnchorEl(null);
              }}
            >
              Submit Bug Report
            </Button>
          </Box>
        </Menu>
      </div>
    </div>
  );
}