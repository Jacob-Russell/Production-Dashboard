import React, { createContext, useState, useRef, useEffect } from 'react';
import { formatTimer } from './utils/helpers';

export const TimerContext = createContext();

export function TimerProvider({ children, fetchProdDashData, fetchMtlGridData, selectedRowRef }) {
    const timerSeconds = 120; // Default timer duration in seconds
    const [isPaused, setIsPaused] = useState(false); // State to control timer pause/resume
    const timerRef = useRef(timerSeconds); // Ref to keep track of the timer value
    const [timerDisplay, setTimerDisplay] = useState(formatTimer(timerSeconds)); // State to display formatted timer

    // Use effect to handle timer countdown
    useEffect(() => {
        if (isPaused) return;

        const intervalId = setInterval(() => {
            if (timerRef.current <= 0) {
                fetchProdDashData && fetchProdDashData(); // Fetch production dashboard data when timer reaches zero
                if (selectedRowRef?.current && fetchMtlGridData) {
                    fetchMtlGridData(selectedRowRef.current); // Fetch material grid data for the selected row
                }
                timerRef.current = timerSeconds; // Reset timer to initial value
            } else {
                timerRef.current -= 1; // Decrement timer
            }
            setTimerDisplay(formatTimer(timerRef.current));
        }, 1000); // Update every second

        return () => clearInterval(intervalId);
    }, [isPaused, timerSeconds]);

    // Reset timer when unpaused
    useEffect(() => {
        if (!isPaused) {
            setTimerDisplay(formatTimer(timerRef.current)); // Update display when timer is unpaused
        }
    }, [isPaused]);

    return (
        <TimerContext.Provider value={{
            isPaused,
            setIsPaused,
            timerDisplay,
            resetTimer: () => { timerRef.current = timerSeconds; setTimerDisplay(formatTimer(timerSeconds)); }
        }}>
            {children}
        </TimerContext.Provider>
    );
}