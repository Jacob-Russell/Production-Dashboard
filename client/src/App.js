import './styles/App.css';
import React, { useState, useEffect, useRef } from 'react';
import SidePanel from './components/SidePanel';
import Navbar from './components/Navbar';
import Login from './components/Login';
import { formatDate, formatPercent, sortOnPSDJ } from './utils/helpers';
import ProdDashGrid from './components/proddashgrid/ProdDashGrid';
import { TimerProvider } from './TimerContext';
import { SessionManagerProvider } from './SessionManager';
import { use } from 'react';

function App() {
  // State to hold the fetched production dashboard data
  const [prodDashData, setProdDashData] = useState([]);
  const [isLoadingProdDash, setIsLoadingProdDash] = useState({ status: false, message: "" });
  // State to hold the fetched unissued materials data 
  const [unissuedMtlData, setUnissuedMtlData] = useState([]);
  const [isLoadingMtlGrid, setIsLoadingMtlGrid] = useState({ status: false, message: "" });
  // Set opCodes state to hold the fetched opCodes for dropdowns
  const [opCodes, setOpCodes] = useState([]);
  const [isLoadingOpCodes, setIsLoadingOpCodes] = useState({ status: false, message: "" }); // Loading state for opCodes
  // State to hold the status codes for dropdowns
  const [statusCodes, setStatusCodes] = useState([]);
  const [isLoadingStatusCodes, setIsLoadingStatusCodes] = useState({ status: false, message: "" }); // Loading state for status codes
  // state to track visibility status of side panel
  const [hiddenStatus, setHiddenStatus] = useState(true);
  // State used to track which row is selected for side panel display and secondary information grid
  const [selectedRow, setSelectedRow] = useState(null);

  // Checks if the app is searching for an active session
  const [isAuthLoading, setIsAuthLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  // Add state for user
  const [username, setUsername] = useState('');

  // used in case the timer reaches 0 at the exact moment a user selects a new row, the timer fetch will not show stale data
  const selectedRowRef = useRef(null);
  // Keep row ref and selected row in sync
  useEffect(() => {
    selectedRowRef.current = selectedRow;
  }, [selectedRow]);

  // Runs on mount and every 
  useEffect(() => {
    const checkVersion = async () => {
      try {
        const response = await fetch('/api/version');
        if (!response.ok) {
          throw new Error('Failed to fetch version');
        }
        const data = await response.json();
        
        // Get the last seen version from localStorage
        const lastSeenVersion = localStorage.getItem('appVersion');
        // If we have a stored version and it doesn't match server version
        if (data.version !== lastSeenVersion) {
          console.warn(`Version mismatch: client has ${lastSeenVersion}, server has ${data.version}`);
          // Force a reload if the version does not match
          console.log('Reloading due to version mismatch');
          window.location.reload();
        }
        
        // Always update the stored version
        localStorage.setItem('appVersion', data.version);
      } catch (error) {
        console.error('Version check error:', error);
      }
    };
    
    // Check the version every 20 seconds
    const interval = setInterval(checkVersion, 20000);
    
    // Initial check on mount
    checkVersion();
    
    // Clean up interval on component unmount
    return () => clearInterval(interval);
  }, []);

  // Check session on load
  useEffect(() => {
    const checkSession = async () => {
      try {
        const response = await fetch('/api/check-session', {
          credentials: 'include'
        });

        if (response.ok) {
          const data = await response.json();
          if (data.authenticated) {
            setIsAuthenticated(true);
            setUsername(data.username);

            // Pre-load data if a session is found, even before the app is fully rendered
            setIsLoadingProdDash({ status: true, message: "Loading Production Dashboard Data..." });
            fetchProdDashData();
            fetchOpCodes();
            fetchStatusCodes();
          }
        }
      } catch (error) {
        console.error('Session check error:', error);
      } finally {
        setIsAuthLoading(false);
      }
    };
    // checks if the user is logged in and has an active session
    checkSession();
  }, []);

  // Stores the currently active MtlGrid query to avoid spamming the database while clicking through rows
  const fetchController = useRef(null);

  // Function to fetch production dashboard data from prod_dash_updatable BAQ
  const fetchProdDashData = async () => {
    fetch('/api/proddash') // proxy connection to backend attached with this link fetches proddash data
      .then(res => res.json())
      .then(data => {
        setProdDashData(sortOnPSDJ(data.value)); // sorts the data on priority, start date, then jobnum
        setIsLoadingProdDash({ status: false, message: "" }); // loading message reset to nothing
      })
      .catch(error => {
        console.error('Fetch error:', error);
        setIsLoadingProdDash({ status: true, message: "Error loading data! Try refreshing the page!" });
      });
  };

  // Function to fetch op codes for dropdown
  const fetchOpCodes = async () => {
    fetch('/api/opcodes') // proxy connection to backend attached with this link fetches op codes
      .then(res => res.json())
      .then(data => {
        setOpCodes(data.value);
        setIsLoadingOpCodes({ status: false, message: "" }); // reset loading message and status
      })
      .catch(error => {
        console.error('Fetch error:', error);
        setIsLoadingOpCodes({ status: true, message: "Error loading Op Codes" });
      });
  };

  // Function to fetch status codes for dropdown
  const fetchStatusCodes = async () => {
    fetch('/api/statuscodes') // proxy connection to backend attached with this link fetches status codes
      .then(res => res.json())
      .then(data => {
        setStatusCodes(data.value);
        setIsLoadingStatusCodes({ status: false, message: "" }); // reset loading message and status
      })
      .catch(error => {
        console.error('Fetch error:', error);
        setIsLoadingStatusCodes({ status: true, message: "Error loading Status Codes" });
      });
  };

  // Toggles the side panel hidden status on or off
  const toggleHiddenStatus = () => {
    setHiddenStatus(prev => !prev);
  };

  // On a refresh, this checks if the selected row still exists. If it does not, then
  // set the selected row to null and set the UnissuedMtlData grid to empty
  // This is just an edge case to handle when a job is deleted while someone has it selected
  useEffect(() => {
    if (!selectedRow) return;
    const stillExists = prodDashData.some(
      item =>
        item.JobOper_JobNum === selectedRow.JobOper_JobNum &&
        item.JobOper_AssemblySeq === selectedRow.JobOper_AssemblySeq &&
        item.JobOper_OprSeq === selectedRow.JobOper_OprSeq
    );
    if (!stillExists) {
      setSelectedRow(null);
      setUnissuedMtlData([]);
    }
  }, [prodDashData, selectedRow]);

  // Gets the id of the current row
  const getRowId = row => `${row.JobOper_JobNum}-${row.JobOper_AssemblySeq}-${row.JobOper_OprSeq}`;

  // when a row is clicked or the mtlgrid dropdown button is clicked, this function is called 
  // and fetches the MtlGrid data to populate the sidepanel and MtlGrid
  const rowClicked = async (item) => {
    // prevents selecting a row multiple times and accidently querying database multiple times
    if (selectedRow && getRowId(selectedRow) === getRowId(item)) return;
    setSelectedRow(item); // update the row for highlighting, side panel, MtlGrid
  };

  // For row expansion (with data fetching)
  const handleExpandRowClicked = async (item) => {
    setSelectedRow(item);
    await fetchMtlGridData(item); // Only fetch when expanding
  };

  // Function to fetch MtlGrid data
  const fetchMtlGridData = async (item) => {
    // do not query if no row selected
    if (!item) return;

    // aborts the current fetch if there is one active when a new row is clicked
    if (fetchController.current) {
      fetchController.current.abort();
    }

    // Makes a new controller for the current fetch request
    const controller = new AbortController();
    fetchController.current = controller;

    setUnissuedMtlData([]); // Clear old data
    setIsLoadingMtlGrid({ status: true, message: "Loading MtlGrid Dashboard Data..." }); // Sets data message that will be displayed when loading

    // gets JobNum and AsmSeq from currently selected row and converts it to a string
    const query = new URLSearchParams({
      JobNum: item.JobOper_JobNum,
      AssemblySeq: item.JobOper_AssemblySeq
    }).toString(); // formats as a URL search parameter

    try {
      // fetch the data using the parameters from URLSearchParams, uses signal to safely abort if a new row is selected
      const res = await fetch(`/api/mtlgrid?${query}`, { signal: controller.signal });
      if (!res.ok) throw new Error("Fetch failed"); // detect if failted
      const data = await res.json();
      setUnissuedMtlData(sortOnPSDJ(data.value)); // sort the data on priority, start date, then job num
      setIsLoadingMtlGrid({ status: false, message: "" }); // reset loading message and status
    } catch (error) {
      if (error.name !== "AbortError") {
        console.error("Fetch error:", error);
        setIsLoadingMtlGrid({ status: true, message: "Error loading data! Try refreshing the page!" }); // Show user there was an error loading their data
      }
    }
  };

  // Add logout function
  const handleLogout = async () => {
    try {
      await fetch('/api/logout', {
        method: 'POST',
        credentials: 'include'
      });
    } finally {
      setIsAuthenticated(false);
      setUsername('');
    }
  };

  // If the app is still checking for authentication, return null to avoid rendering login page
  // This prevents flickering of the login page while the session check is in progress
  if (isAuthLoading) {
    return null;
  }

  if (!isAuthenticated) {
    return <Login
      onLogin={(username) => {
        setIsAuthenticated(true);
        setUsername(username);

        // Load initial data
        setIsLoadingProdDash({ status: true, message: "Loading Production Dashboard Data..." });
        fetchProdDashData();
        fetchOpCodes();
        fetchStatusCodes();
      }}
    />;
  }

  return (
    <SessionManagerProvider setIsAuthenticated={setIsAuthenticated} setUsername={setUsername}>

      <TimerProvider // wraps the app in the TimerContext to provide timer functionality on any level of the app
        fetchProdDashData={fetchProdDashData}
        fetchMtlGridData={fetchMtlGridData}
        selectedRowRef={selectedRowRef}
      >
        <div className="App" >
          <Navbar
            toggleHiddenStatus={toggleHiddenStatus}
            hiddenStatus={hiddenStatus}
            setIsLoggedIn={setIsAuthenticated}
            username={username}
            handleLogout={handleLogout}
            prodDashData={prodDashData}
            isLoadingProdDash={isLoadingProdDash}
          />
          <div className="main-content">
            <div className="main-grid">
              <ProdDashGrid
                prodDashData={prodDashData}
                setProdDashData={setProdDashData}
                selectedRow={selectedRow}
                setSelectedRow={setSelectedRow}
                rowClicked={rowClicked}
                expandRowClicked={handleExpandRowClicked}
                isLoadingProdDash={isLoadingProdDash}
                unissuedMtlData={unissuedMtlData}
                isLoadingMtlGrid={isLoadingMtlGrid}
                getRowId={getRowId}
                opCodes={opCodes} // Pass opCodes to ProdDashGrid so they can be passed to search row
                isLoadingOpCodes={isLoadingOpCodes} // Pass loading state for opCodes
                statusCodes={statusCodes} // Pass status codes to ProdDashGrid
                isLoadingStatusCodes={isLoadingStatusCodes} // Pass loading state for status codes
              />
            </div>
            <SidePanel selectedRow={selectedRow} formatDate={formatDate} hiddenStatus={hiddenStatus} formatPercent={formatPercent} // ./components/SidePanel.js
            />
          </div>
        </div>
      </TimerProvider>
    </SessionManagerProvider>
  );
}

export default App;
