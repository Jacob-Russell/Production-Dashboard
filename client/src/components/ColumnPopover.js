import React, { useEffect, useRef, useState } from 'react';
import {
  Box,
  Popover,
  TextField,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Divider,
  Switch,
  Button,
} from '@mui/material';
import { saveColumnVisibility } from '../utils/localStorage.js'; // Adjust the import path as needed
import { dateColumnIds, efficiencyColumnIds } from './proddashgrid/ProdDashGridColumns.js';

export const ColumnPopover = ({ table, open, onClose, initialPosition, handleSearchChange, setColumnVisibility, gridId }) => {
  // State to manage drag position
  const [dragPosition, setDragPosition] = useState(initialPosition || { top: 100, left: 100 });
  // Refs to manage drag state
  const dragOffsetRef = useRef({ x: 0, y: 0 });
  // Ref to track if currently dragging
  const isDraggingRef = useRef(false);
  // Ref to store the popover element
  const popoverRef = useRef(null);

  // Effect to set initial position when component mounts
  useEffect(() => {
    if (initialPosition) {
      setDragPosition(initialPosition);
    }
  }, [initialPosition]);

  // Mouse control to start the popover drag event
  const handleMouseDown = (e) => {
    e.preventDefault();
    // Get actual popover position on screen (after render)
    const popoverRect = popoverRef.current?.getBoundingClientRect();
    if (!popoverRect) return;
    // Calculate drag offset based on real popover position, not stored position
    dragOffsetRef.current = {
      x: e.clientX - popoverRect.left,
      y: e.clientY - popoverRect.top,
    };
    isDraggingRef.current = true;
    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
  };

  // Mouse move handler to update position while dragging
  // Ensures popover stays within viewport bounds
  const handleMouseMove = (e) => {
    if (!isDraggingRef.current) return;
    // Get viewport dimensions
    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;
    // Get current popover position
    const popoverRect = popoverRef.current?.getBoundingClientRect();
    if (!popoverRect) return;
    // Calculate new position ensuring it stays inside viewport
    let newLeft = e.clientX - dragOffsetRef.current.x;
    let newTop = e.clientY - dragOffsetRef.current.y;
    // Clamp position to viewport bounds
    newLeft = Math.min(Math.max(0, newLeft), viewportWidth - popoverRect.width);
    newTop = Math.min(Math.max(0, newTop), viewportHeight - popoverRect.height);
    // Update state with new position
    setDragPosition({ left: newLeft, top: newTop });
  };

  // Mouse up handler to stop dragging
  const handleMouseUp = () => {
    isDraggingRef.current = false;
    document.removeEventListener('mousemove', handleMouseMove);
    document.removeEventListener('mouseup', handleMouseUp);
  };

  // Cleanup event listeners on unmount
  useEffect(() => {
    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, []);

  // Get all leaf columns from the table
  const allLeafColumns = table.getAllLeafColumns();
  // State to manage search input for searching for a column to hide or show
  const [columnSearch, setColumnSearch] = useState('');
  // Filter columns based on search input
  const filteredColumns = allLeafColumns.filter(col =>
    col.columnDef.header?.toString().toLowerCase().includes(columnSearch.toLowerCase())
  );
  // Check if all columns are disabled (not visible)
  const allColumnsDisabled = () => allLeafColumns.every(col => !col.getIsVisible());

  return (
    <Popover
      open={open}
      anchorReference="anchorPosition"
      anchorPosition={dragPosition}
      onClose={() => {
        if (!allColumnsDisabled()) { // Only close if not all columns are hidden
          onClose();
          setColumnSearch('');
        }
      }}
      anchorOrigin={{ vertical: 'top', horizontal: 'left' }}
      transformOrigin={{ vertical: 'top', horizontal: 'left' }}
    >
      <Box ref={popoverRef} sx={{ p: 0, minWidth: 250 }}>
        {/* Drag handle */}
        <Box
          onMouseDown={handleMouseDown}
          sx={{
            cursor: 'move',
            backgroundColor: '#f5f5f5',
            px: 2,
            py: 1,
            borderBottom: '1px solid #ddd',
            fontWeight: 600,
            userSelect: 'none',
          }}
        >
          Manage Columns
        </Box>

        {/* Content */}
        <Box sx={{ padding: 2 }}>
          <TextField
            size="small"
            placeholder="Search columns"
            value={columnSearch}
            onChange={e => setColumnSearch(e.target.value)}
            fullWidth
            sx={{ mb: 1 }}
            margin="none"
          />

          <Box sx={{ padding: '10px' }}>Toggle Column Visibility</Box>
          <Divider sx={{ mb: 1 }} />

          <Box sx={{ maxHeight: 250, minHeight: 250, overflow: 'auto', mb: 1 }}>
            <List dense>
              {filteredColumns.map(col => (
                <ListItem key={col.id} disablePadding>
                  <ListItemButton
                    onClick={() => {
                      col.toggleVisibility();
                      if (handleSearchChange) {
                        if (efficiencyColumnIds.includes(col.id)) {
                          handleSearchChange(col.id, { mode: '>', value: '' });
                        } else if (dateColumnIds.includes(col.id)) {
                          handleSearchChange(col.id, { mode: '>=', value: '' });
                        } else {
                          handleSearchChange(col.id, '');
                        }
                      }
                      setTimeout(() => {
                        const newVisibility = table.getState().columnVisibility;
                        setColumnVisibility(newVisibility);
                        saveColumnVisibility(gridId, newVisibility);
                      }, 0);
                    }}
                  >
                    <ListItemIcon>
                      <Switch // toggle switch
                        edge="start"
                        checked={col.getIsVisible()}
                        tabIndex={-1}
                        disableRipple
                      />
                    </ListItemIcon>
                    <ListItemText primary={col.columnDef.header} />
                  </ListItemButton>
                </ListItem>
              ))}
            </List>
          </Box>

          <Box mt={1} display="flex" justifyContent="flex-end" alignItems="center">
            <Button // close button
              size="small"
              onClick={() => { // stop searching for columns when the popover is closed
                onClose();
                setColumnSearch('');
              }}
              disabled={allColumnsDisabled()}
            >
              Close
            </Button>
          </Box>
        </Box>
      </Box>
    </Popover>
  );
};
