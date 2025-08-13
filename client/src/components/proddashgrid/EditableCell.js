import { useState, useEffect, useContext, useRef } from 'react';
import { TimerContext } from '../../TimerContext';
import { CheckCircle, Cancel } from '@mui/icons-material';
import { Box, Tooltip, Input, CircularProgress } from '@mui/material'

/**
 * Renders a status indicator icon based on the current cell editing state.
 * 
 * @component
 * @param {Object} props - The component props.
 * @param {string} props.status - The current editing status of the cell.
 *   Possible values:
 *     - 'editing': Displays a circular progress spinner to indicate ongoing edit operation.
 *     - 'saved': Displays a green check mark icon to indicate successful save.
 *     - 'cancelled': Displays a red cancel icon to indicate cancelled edit.
 *     - any other value: Renders nothing.
 * @returns {JSX.Element|null} The appropriate icon based on status, or null if status is not recognized.
 * 
 * @example
 * // Show a loading spinner during save operation
 * <CellStatusIndicator status="editing" />
 * 
 * @example
 * // Show a check mark for successful save
 * <CellStatusIndicator status="saved" />
 */
function CellStatusIndicator({ status }) {
  if (status === 'editing') {
    return (
      <Box sx={{ ml: 1, display: 'flex', alignItems: 'center', color: 'inherit' }}>
        <CircularProgress size={18} sx={{ color: 'currentColor' }} />
      </Box>
    );
  }
  if (status === 'saved') {
    return (
      <CheckCircle sx={{ ml: 1, fontSize: 18, color: 'currentColor', verticalAlign: 'middle' }} />
    );
  }
  if (status === 'cancelled') {
    return (
      <Cancel sx={{ ml: 1, fontSize: 18, color: 'currentColor', verticalAlign: 'middle' }} />
    );
  }
  return null;
}

// Editable cell component for the production dashboard grid
// Allows inline editing of cell values with optional tooltip and all-caps formatting
/**
 * EditableCell is a React component that renders an editable cell for a data grid.
 * It manages editing state, supports tooltips, and handles save/cancel actions.
 * The cell value can be transformed to uppercase if specified.
 *
 * @param {Object} props - The component props.
 * @param {Object} props.info - Information about the cell, including value and column definition.
 * @param {Function} [props.setSelectedRow] - Optional function to set the selected row when the cell is focused.
 * @param {boolean} [props.tooltip=false] - Whether to show a tooltip with the cell value.
 * @param {boolean} [props.allCaps=false] - Whether to display and edit the value in all uppercase letters.
 * @returns {JSX.Element} The rendered editable cell component.
 */
export function EditableCell({
  info,
  setSelectedRow,
  tooltip = false,
  allCaps = false,
}) {
  const initialValue = allCaps
    ? (info.getValue() || '').toUpperCase()
    : info.getValue() || '';
  // State to manage input value and edit status
  const [inputValue, setInputValue] = useState(initialValue);
  // State to manage edit status and show/hide indicators
  const [editStatus, setEditStatus] = useState('idle'); // idle | editing | saved | cancelled
  // Access the TimerContext to pause the timer during edits
  const { setIsPaused } = useContext(TimerContext);
  // Reference to store the current value of the cell
  const cellValue = info.getValue();
  // Use a ref to keep track of the previous value for cancel functionality
  const prevValueRef = useRef(cellValue);
  // Reference to track if the edit was cancelled
  const cancelledRef = useRef(false);
  // Reference to track the save trigger
  const saveTriggeredRef = useRef(false);

  // Effect to update input value when cell value changes
  // This ensures the input reflects the current value of the cell
  useEffect(() => {
    setInputValue(allCaps ? (cellValue || '').toUpperCase() : cellValue || '');
    setEditStatus('idle');
    prevValueRef.current = cellValue;
    // eslint-disable-next-line
  }, [cellValue]);

  // Patch function (simulate async save)
  const saveValue = async (value) => {
    setEditStatus('editing'); // Set status to editing while saving
    setIsPaused(true); // pause timer during edit
    await info.column.columnDef.onCellEdit?.(info, value);
    setEditStatus('saved'); // Set status to saved after patch
    setIsPaused(false); // Resume timer after edit
    setTimeout(() => setEditStatus('idle'), 1200); // Hide check after 1.2s
  };

  // Cancel edit
  const cancelEdit = () => {
    cancelledRef.current = true;
    setInputValue(allCaps ? (prevValueRef.current || '').toUpperCase() : prevValueRef.current || '');
    setEditStatus('cancelled');
    setIsPaused(false);
    setTimeout(() => setEditStatus('idle'), 1200);
  };

  // Input element for editing the cell value
  const input = (
    <Input
      className='updatable-cell-input'
      value={inputValue}
      inputProps={{ tabIndex: -1 }} // <-- This disables tabbing into the input
      onFocus={() => setSelectedRow && setSelectedRow(info.row.original)}
      onChange={e => {
        const val = allCaps ? e.target.value.toUpperCase() : e.target.value;
        setInputValue(val);
        setEditStatus('editing');
        setIsPaused(true);
        cancelledRef.current = false; // reset on edit
      }}
      onBlur={() => {
        if (!cancelledRef.current && !saveTriggeredRef.current) {
          saveValue(inputValue);
        }
        cancelledRef.current = false; // reset for next edit
        saveTriggeredRef.current = false; // reset for next edit
      }}
      onKeyDown={e => {
        if (e.key === 'Enter') {
          saveTriggeredRef.current = true;
          saveValue(e.target.value);
          e.target.blur();
        }
        if (e.key === 'Escape') {
          cancelEdit();
          e.target.blur();
        }
      }}
      sx={{ flex: 1, minWidth: 0, pr: editStatus === 'editing' || editStatus === 'saved' || editStatus === 'cancelled' ? 4 : 0 }}
    />
  );

  // return the input wrapped in a tooltip if specified
  // also includes the status indicator for edit status
  return tooltip ? (
    <Tooltip
      title={info.getValue() || ''}
      arrow
      placement="top"
      slotProps={{
        tooltip: {
          sx: {
            fontSize: '0.95rem',
            maxWidth: 200,
            whiteSpace: 'pre-line',
            overflowWrap: 'break-word',
          },
        },
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', position: 'relative' }}>
        {input}
        <Box sx={{
          position: 'absolute',
          right: 6,
          top: '50%',
          transform: 'translateY(-50%)',
          pointerEvents: 'none',
          display: 'flex',
          alignItems: 'center'
        }}>
          <CellStatusIndicator status={editStatus} />
        </Box>
      </Box>
    </Tooltip>
  ) : (
    <Box sx={{ display: 'flex', alignItems: 'center', position: 'relative' }}>
      {input}
      <Box sx={{
        position: 'absolute',
        right: 6,
        top: '50%',
        transform: 'translateY(-50%)',
        pointerEvents: 'none',
        display: 'flex',
        alignItems: 'center'
      }}>
        <CellStatusIndicator status={editStatus} />
      </Box>
    </Box>
  );
}