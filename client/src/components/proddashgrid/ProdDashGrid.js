import React, { useState, useEffect, useMemo } from 'react';
import {
  Box,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  TablePagination
} from '@mui/material';
import { useReactTable, getCoreRowModel, getPaginationRowModel, flexRender } from '@tanstack/react-table';
import { getCellClassName, extractDate } from '../../utils/helpers.js';
import { ColumnPopover } from '../ColumnPopover.js'
import { StickyHeaderRow } from '../StickyHeaderRow.js';
import { StickySearchRow } from './StickySearchRow.js';
import MtlGrid from '../mtlgrid/MtlGrid.js';
import { getColumnDefs, checkboxColumnIds, colVisibility, dateColumnIds, efficiencyColumnIds, multiSelectColumnIds, editableCellColumns } from './ProdDashGridColumns.js';
import { KeyboardArrowDown } from '@mui/icons-material';
import { KeyboardArrowRight } from '@mui/icons-material';
import {
  getColumnWidths,
  getColumnVisibility,
  getColumnOrder,
  getPaginationPageSize,
  getColumnNames,
  savePaginationPageSize,
  getWorkCenterStatus,
  getOpCodes
} from '../../utils/localStorage.js';

export default function ProdDashGrid({
  prodDashData,
  setProdDashData,
  selectedRow,
  setSelectedRow,
  rowClicked,
  isLoadingProdDash,
  unissuedMtlData,
  isLoadingMtlGrid,
  getRowId,
  opCodes,
  isLoadingOpCodes,
  statusCodes,
  isLoadingStatusCodes,
  expandRowClicked,
}) {
  // gridId used in saving to localStorage
  const gridId = "prodDashGrid";

  // State to hold the selected row. Used to populate mtl grid and additional info side panel
  const columnDefs = useMemo(() => getColumnDefs(setSelectedRow), [setSelectedRow]);
  // State to track the user's search input in the production dashboard, keys automatically created as needed
  const [searchTerms, setSearchTerms] = useState({
    // Regular row Example: 
    //      Calculated_Priority: '',

    // These are special columns that have multiple values or search modes
    // access using value.value and value.mode
    Calculated_Efficiency: { value: '', mode: '>' },
    JobOper_StartDate: { value: '', mode: '>=' },
    JobOper_DueDate: { value: '', mode: '>=' },
    JobOper_LastLaborDate: { value: '', mode: '>=' },
    JobHead_TravelerLastPrinted: { value: '', mode: '>=' },
    JobOper_ShortChar01: { value: '', mode: '=' }, // Status Code
    JobOper_OpCode: getOpCodes(gridId), // OpCode multi-select
    Calculated_WorkcenterStatus: getWorkCenterStatus(gridId), // Workcenter Status multi-select
  });

  // holds boolean to show manage columns popover for column visibility
  const [showManageColumns, setShowManageColumns] = useState(false);
  // the coords at which the popover will render initially
  const [popoverCoords, setPopoverCoords] = useState({ top: 100, left: 100 });
  // stores the id of the currently expanded MtlGrid dropdown
  const [expandedRowId, setExpandedRowId] = useState(null);
  // Holds whether a patch is currently in progress or not
  // used to warn user if they try to leave during a patch
  const [patchInProgress, setPatchInProgress] = useState(false);
  // session expired state to catch any patches that fail due to session expiration
  // this is just a failsafe. It should not be possible for a patch to fail due to session expiration
  // because a pop up should extend a session before it expires or log the user out
  const [sessionExpired, setSessionExpired] = useState(false);

  // Initial pagination state for starting pageIndex and starting pageSize (number of records)
  const [pagination, setPagination] = useState({
    pageIndex: 0,
    pageSize: 15,
  });

  // State to hold the column order
  const [columnOrder, setColumnOrder] = useState(
    columnDefs.map(col => col.accessorKey || col.id)
  );

  // State to hold the column widths
  const [columnWidths, setColumnWidths] = useState(
    Object.fromEntries(columnDefs.map(col => [col.accessorKey, col.size || 100]))
  );

  // Warn user if they try to leave during a PATCH
  useEffect(() => {
    const handleBeforeUnload = (e) => {
      if (patchInProgress) {
        e.preventDefault();
        e.returnValue = ''; // Required for Chrome
        return '';
      }
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [patchInProgress]);

  // Sends a patch request to the server to update the data when a cell is edited (enter pressed on cell)
  const handleCellSave = (info, newValue) => {
    setPatchInProgress(true);

    // Update UI immediately to reflect the typed changes
    setProdDashData(prev =>
      prev.map(row =>
        getRowId(row) === getRowId(info.row.original)
          ? { ...row, [info.column.id]: newValue }
          : row
      )
    );

    // Create body with all original values but update the edited field 
    // This is the part of the patch that the ERP requires, where each piece of data 
    // must be the same except (except the new value) to ensure the patch works correctly
    // on the ERP's end
    const body = {
      ...info.row.original,
      [info.column.id]: newValue
    };

    console.log('Sending PATCH with body:', body);

    // send the patch. Browser cookies hold authentication info
    // so we can use credentials: 'include' to send cookies with the request
    fetch('/api/proddash/patch', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body), // Send the entire row with the updated value
      credentials: 'include' // Important: include cookies
    })
      .then(response => {
        if (!response.ok) {
          if (response.status === 401) {
            setSessionExpired(true); // Handle session expiration
          }
          throw new Error('Failed to update data');
        }
        return response.json();
      })
      .then(data => {
        console.log('Update successful:', data);
      })
      .catch(err => {
        console.error('Update failed:', err);
        // Revert the UI change on error
        setProdDashData(prev => [...prev]);
      })
      .finally(() => {
        // allow the user to leave again
        setPatchInProgress(false);
      });
  };
  // state to hold column names for renaming columns
  const [columnNames, setColumnNames] = useState(() => {
      const saved = getColumnNames(gridId);
      if (Object.keys(saved).length) return saved;
      return columnDefs.reduce((acc, col) => {
        acc[col.accessorKey] = col.header || col.id;
        return acc;
      }, {});
    });

  // Memoize the column definitions to avoid unnecessary re-renders
  // This will ensure that the columns are only recalculated when necessary
  const derivedColumnDefs = useMemo(() => {
    return columnDefs.map(col => ({
      ...col,
      header: columnNames[col.accessorKey] || col.header || col.id, // <-- Use custom name if present
      size: columnWidths[col.accessorKey] !== undefined
        ? columnWidths[col.accessorKey]
        : col.size || 100,
      ...(editableCellColumns.includes(col.accessorKey) && { onCellEdit: handleCellSave })
    }));
  }, [columnDefs, columnWidths, columnNames]);

  // State to hold the column visibility
  const [columnVisibility, setColumnVisibility] = useState(colVisibility);

  // Logic for filtering searchTerms
  const filteredData = useMemo(() =>
    prodDashData.filter(item =>
      Object.entries(searchTerms).every(([key, value]) => {

        // If the value is empty, undefined, or null, skip filtering for that column
        // Extra logic to check value.value search fields
        if ((value === '' || value === undefined || value === null) ||
          ((efficiencyColumnIds.includes(key) ||
            dateColumnIds.includes(key) || key === 'JobOper_ShortChar01') &&
            (value.value === undefined || value.value === '' || value.value === null))
        ) return true;

        // Status code column: value is { value: [], mode: '=' | '!=' }
        if (key === 'JobOper_ShortChar01' && typeof value === 'object') {
          const selectedValues = value.value || [];
          const mode = value.mode || '=';
          if (!Array.isArray(selectedValues) || selectedValues.length === 0) return true; // No filter

          if (mode === '=') {
            return selectedValues.includes(item[key]);
          } else if (mode === '!=') {
            return !selectedValues.includes(item[key]);
          }
          return true;
        }

        // Checkbox columns (value is true, false, or '')
        if (checkboxColumnIds.includes(key)) {
          if (value === '') return true;
          return item[key] === value;
        }

        // Efficiency filtering logic
        if (efficiencyColumnIds.includes(key) && typeof value === 'object') {
          const actualFormatted = (item[key] * 100).toFixed(2); // Convert to % string
          const inputNum = parseFloat(value.value);
          if (isNaN(inputNum)) return false; // If input is not a number, don't filter
          if (Number(actualFormatted) === 0 && !((value.mode === '>=' || value.mode === '<=') && inputNum === 0)) {
            return false;
          }
          switch (value.mode) { // logic for efficiency filtering
            case '>=': return actualFormatted >= inputNum;
            case '<=': return actualFormatted <= inputNum;
            case '>': return actualFormatted > inputNum;
            case '<': return actualFormatted < inputNum;
            default: return false;
          }
        }

        // Multi-select columns (e.g. OpCode, Status) - value is an array of selected options
        if (multiSelectColumnIds.includes(key)) {
          if (!Array.isArray(value) || value.length === 0) return true; // No filter
          return value.includes(item[key]);
        }

        // Special INCLUDES searches (e.g. status/comment/activeEmp)
        if (['JobOper_Character01', 'Calculated_WorkcenterStatus', 'JobHead_KittingNotes_c', 'Calculated_PrevComment', 'Calculated_ActiveEmps'].includes(key)) {
          return (item[key] ?? '').toString().toLowerCase().includes(value.toLowerCase());
        }

        // Date filtering logic (works like efficiency)
        if (dateColumnIds.includes(key)) {
          if (typeof value === 'object') {
            const itemDate = extractDate(item[key]);
            const filterDate = extractDate(value.value);
            if (!itemDate || !filterDate) return false;

            // Compare raw ISO strings (safe for YYYY-MM-DD)
            switch (value.mode) {
              case '>=': return itemDate >= filterDate;
              case '<=': return itemDate <= filterDate;
              case '=': return itemDate === filterDate;
              default: return false; // Default case if mode is not recognized
            }
          }
        }

        // Default string match - nothing special here!
        return (item[key] ?? '').toString().toLowerCase().startsWith(value.toLowerCase());
      })
    ),
    [prodDashData, searchTerms, checkboxColumnIds]
  );

  // set up initial states using localStorage
  useEffect(() => {
    const savedWidths = getColumnWidths(gridId);
    const savedVisibility = getColumnVisibility(gridId);
    const savedOrder = getColumnOrder(gridId);
    const savedPageSize = getPaginationPageSize(gridId);

    if (savedOrder.length) setColumnOrder(savedOrder);
    if (savedPageSize) setPagination(prev => ({ ...prev, pageSize: savedPageSize }));
    if (savedWidths && Object.keys(savedWidths).length) setColumnWidths(savedWidths);
    if (Object.keys(savedVisibility).length) setColumnVisibility(savedVisibility);
  }, []);

  // Holds all of the reactTable initial settings
  const table = useReactTable({
    data: filteredData,
    columns: derivedColumnDefs,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getRowId: getRowId,
    state: {
      pagination,
      columnOrder,
      columnVisibility,
      columnWidths,
    },
    onPaginationChange: setPagination,
    onColumnOrderChange: setColumnOrder,
    onColumnVisibilityChange: setColumnVisibility,
    onColumnWidthsChange: setColumnWidths,
    onColumnNamesChange: setColumnNames,
    autoResetPageIndex: false, // Prevent auto-resetting page index on data change
    columnResizeMode: 'onChange', // Resize columns on change
    enableColumnResizing: true, // Enable column resizing
    initialState: {
      columnVisibility: colVisibility, // Set initial column visibility if no localStorage values found
      columnWidths: columnDefs.map(col => col.size || 100), // Set initial column widths based on columnDefs
    }
  });

  // Updates searchTerm state as user types
  const handleSearchChange = (key, value) => {
    setSearchTerms(prevTerms => {
      // If value and mode object column, merge with existing object
      if (efficiencyColumnIds.includes(key) || dateColumnIds.includes(key)) { // the special columns with value and mode
        return {
          ...prevTerms,
          [key]: {
            ...prevTerms[key],
            ...value // either { mode } or { value }
          }
        };
      }

      // Regular case (string or boolean)
      return {
        ...prevTerms,
        [key]: value
      };
    });
  };

  // reset pagination to page 0 on filter change or search term change, because search results are likely to change
  useEffect(() => {
    setPagination(prev => ({ ...prev, pageIndex: 0 }));
  }, [searchTerms]);

  return (
    <>
      {sessionExpired && (
        <div
          style={{
            position: 'fixed',
            zIndex: 9999,
            top: 0, left: 0, right: 0, bottom: 0,
            background: 'rgba(0,0,0,0.85)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'white',
            flexDirection: 'column'
          }}
        >
          <h2>Session Expired</h2>
          <p>
            A new version of the app is available, or your session has expired.<br />
            Please refresh the page to login again. Your comment change will not be saved.
          </p>
          <button
            style={{ fontSize: 18, padding: '10px 30px', marginTop: 20 }}
            onClick={() => window.location.reload()}
          >
            Refresh
          </button>
        </div>
      )}

      <Box sx={{ width: '100%', height: 'calc(100% - 52px)' }}>
        <TableContainer component={Paper} sx={{ overflowX: 'auto', height: '100%' }}>
          <Table stickyHeader sx={{ minWidth: 'fit-content', width: 'fit-content', tableLayout: 'fixed' }} aria-label="prod dash table">
            <TableHead >
              <StickyHeaderRow // sticky header row component
                className="prod-dash-sticky-header"
                table={table}
                gridId={gridId}
                setPopoverCoords={setPopoverCoords}
                setShowManageColumns={setShowManageColumns}
                handleSearchChange={handleSearchChange}
                searchTerms={searchTerms}
                setSearchTerms={setSearchTerms}
                prependSpacerCell={true}
                setColumnOrder={setColumnOrder}
                setColumnWidths={setColumnWidths}
                setColumnVisibility={setColumnVisibility}
                setColumnNames={setColumnNames}
                columnDefs={columnDefs}
                columnNames={columnNames}
              >
              </StickyHeaderRow>

              <StickySearchRow // sticky search row component 
                table={table}
                checkboxColumnIds={checkboxColumnIds}
                dateColumnIds={dateColumnIds}
                efficiencyColumnIds={efficiencyColumnIds}
                searchTerms={searchTerms}
                handleSearchChange={handleSearchChange}
                prependSpacerCell={true} // only used if there is a dropdown (like mtl grid expand) inside of the grid
                isLoadingOpCodes={isLoadingOpCodes} // Pass loading state for opCodes
                isLoadingStatusCodes={isLoadingStatusCodes} // Pass loading state for status codes
                dropDownSources={{ // MULTI-SELECT DROPDOWNS ONLY, but can be expanded to other types as more dropdowns need to be added
                  JobOper_OpCode: opCodes, // key is colId, value is array of options
                  JobOper_ShortChar01: statusCodes, // key is colId, value is array of options
                  // Future: Another_Column: anotherArray
                }} // From App.js Pass opCodes to StickySearchRow for dropdowns'
                gridId={gridId} // Pass gridId to StickySearchRow for localStorage
              >
              </StickySearchRow>
            </TableHead>

            <TableBody >
              {isLoadingProdDash.status ? ( // Render the loading status message row
                <TableRow className='no-hover-table'>
                  <TableCell colSpan={columnDefs.length + 1} align="center">
                    {isLoadingProdDash.message}
                  </TableCell>
                </TableRow>
              ) : (
                table.getPaginationRowModel().rows.map(row => {
                  const rowId = getRowId(row.original);
                  return (
                    <React.Fragment key={rowId} // In order to nest a row within another row, we need to treat it as its own react component, 
                    // hence using react.fragment inside a second return here
                    >
                      {/* Master Row */}
                      <TableRow
                        className={selectedRow && rowId === getRowId(selectedRow) ? 'selected-row' : ''}
                        onClick={() => {
                          // Only update selected row and collapse dropdown if a different row is clicked
                          const clickedRowId = getRowId(row.original);
                          if (expandedRowId && clickedRowId !== expandedRowId) {
                            setExpandedRowId(null);
                          }
                          // This now only selects the row without fetching data
                          rowClicked(row.original);
                        }}
                      >
                        {/* Expand Button */}
                        <TableCell
                          style={{ width: 56, textAlign: 'center', cursor: 'pointer' }}
                          onClick={(e) => {
                            e.stopPropagation();

                            // Check if we're opening or closing
                            const isCurrentlyExpanded = expandedRowId === rowId;
                            // Update expanded state
                            setExpandedRowId(prev => prev === rowId ? null : rowId);
                            // Only fetch data if we're opening the dropdown, not closing it
                            if (!isCurrentlyExpanded) {
                              expandRowClicked(row.original);
                            }
                          }}
                        >
                          {(expandedRowId === rowId && selectedRow && rowId === getRowId(selectedRow)) // conditionally check which icon to show
                            ? <KeyboardArrowDown className="menu-icons"></KeyboardArrowDown>
                            : <KeyboardArrowRight className="menu-icons"></KeyboardArrowRight>}
                        </TableCell>

                        {/* Main Data Cells */}
                        {row.getVisibleCells().map(cell => (
                          <TableCell
                            key={cell.id}
                            className={getCellClassName(cell, row)}
                            style={{
                              width: cell.column.getSize(),
                              maxWidth: cell.column.getSize(),
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              whiteSpace: 'nowrap',
                              // padding: '14px 10px',
                            }}
                          >
                            {flexRender(
                              cell.column.columnDef.cell ?? cell.column.columnDef.header,
                              cell.getContext()
                            )}
                          </TableCell>
                        ))}
                      </TableRow>

                      {/* Detail Row */}
                      {expandedRowId === rowId && selectedRow && rowId === getRowId(selectedRow) && ( // Only render detail row if this is the selected row and it is expanded
                        // This is the row that will show the MtlGrid component
                        <TableRow key={`${rowId}-detail`} className='no-hover-detailrow' width='100px'>
                          <div
                            className="bottom-section"
                            style={{
                              height: '100%',
                              minWidth: 'fit-content',

                              zIndex: 2,
                              borderRadius: '8px',
                              padding: '16px',
                            }}
                          >
                            <MtlGrid sx={{ position: 'sticky', width: '100%' }} // Here is the internal MtlGrid component that shows the unissued material for the selected job
                              className="MtlGrid"
                              unissuedMtlData={unissuedMtlData}
                              isLoadingMtlGrid={isLoadingMtlGrid}
                              selectedRow={row.original}
                              columnNames={columnNames}
                              setColumnNames={setColumnNames}
                            />
                            <div
                              className="unissued-mtl-label"
                              style={{
                                zIndex: 3,
                                padding: '4px 12px',
                                boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
                                backgroundColor: '#fff',
                              }}
                            >
                              <span className="page-num">
                                {isLoadingMtlGrid.status
                                  ? 'Loading material items for selected job…'
                                  : `${unissuedMtlData.length} material items for selected job`}
                              </span>
                            </div>
                          </div>
                        </TableRow>
                      )}
                    </React.Fragment>
                  );
                })
              )}
            </TableBody>

          </Table>
        </TableContainer>
        <Box // Table footer with pagination controls
          sx={{
            bottom: 0,
            zIndex: 1,
            height: '52px'
          }}
        >
          {/* Pagination */}
          <TablePagination // pagination controls at the bottom of the grid used for changing pages
            component="div"
            count={table.getFilteredRowModel().rows.length}
            page={pagination.pageIndex}
            onPageChange={(_, newPage) => {
              setPagination(prev => ({ ...prev, pageIndex: newPage }));
              document.querySelector('.MuiTableContainer-root').scrollTop = 0; // Reset scroll position to top on page change
            }}
            rowsPerPage={pagination.pageSize}
            onRowsPerPageChange={e => {
              const newSize = Number(e.target.value);
              setPagination(prev => ({
                ...prev,
                pageSize: newSize,
                pageIndex: 0,
              }));
              savePaginationPageSize(gridId, newSize); // save to localStorage
            }}
            rowsPerPageOptions={[15, 30, 50, 100]}
            showFirstButton // set pageIndex to 0
            showLastButton // set pageIndex to total pages
          />
        </Box>
        <ColumnPopover // popover column management component
          table={table}
          open={showManageColumns}
          onClose={() => setShowManageColumns(false)}
          initialPosition={popoverCoords}
          handleSearchChange={handleSearchChange}
          setColumnVisibility={setColumnVisibility}
          gridId={gridId}
        />
      </Box>
    </>
  );
}
