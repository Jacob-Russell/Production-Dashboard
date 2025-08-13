import React, { useState, useEffect, useRef } from 'react';
import {
    TableRow,
    TableCell,
    Box,
    IconButton,
    Menu,
    MenuItem
} from '@mui/material';
import { MoreVert, VisibilityOff, Undo, ViewColumn, RestartAlt, SearchOff, Edit } from '@mui/icons-material';
import { flexRender } from '@tanstack/react-table';
import {
    saveColumnWidths,
    saveColumnVisibility,
    saveColumnOrder,
    saveColumnNames,
    saveOpCodes,
    saveWorkCenterStatus
} from '../utils/localStorage.js';
import { dateColumnIds, efficiencyColumnIds } from './proddashgrid/ProdDashGridColumns.js';

export const StickyHeaderRow = ({
    table,
    gridId,
    setPopoverCoords,
    setShowManageColumns,
    handleSearchChange,
    searchTerms,
    setSearchTerms,
    prependSpacerCell,
    setColumnOrder,
    setColumnVisibility,
    setColumnWidths,
    setColumnNames,
    columnDefs,
    className,
    columnNames,
}) => {
    // holds the anchor point (which 3 dots you clicked) as a state to know where to display the dropdown
    const [columnMenuAnchor, setColumnMenuAnchor] = useState(null);
    // State to store the active menu column id
    const [columngMenuId, setcolumnMenuId] = useState(null);
    // Stores the ID of the column being dragged
    const [draggedColId, setDraggedColId] = useState(null);
    // Stores the current cell ID where the column will drop. 
    const [dropTargetColId, setDropTargetColId] = useState(null);
    // State to track if a column is being resized
    // This is used to turn off reorderable columns while resizing
    const [isResizing, setIsResizing] = useState(false);

    // handles opening the column dropdown menu
    const handleOpenColumnMenu = (event, columnId) => {
        setcolumnMenuId(columnId);
        setColumnMenuAnchor(event.currentTarget);
    };

    // handles closing the column dropdown menu
    const handleCloseColumnMenu = () => {
        setcolumnMenuId(null);
        setColumnMenuAnchor(null);
    };

    // Ref to track if a column is currently being resized
    const resizingRef = useRef(false);

    // Effect to handle global mouse up events for resizing
    // This ensures that when the user releases the mouse button, resizing stops
    useEffect(() => {
        const handleGlobalMouseUp = () => {
            if (resizingRef.current) {
                resizingRef.current = false;
                const newWidths = {};
                table.getAllLeafColumns().forEach(col => {
                    newWidths[col.id] = col.getSize();
                });
                saveColumnWidths(gridId, newWidths);
            }
        };

        window.addEventListener('mouseup', handleGlobalMouseUp);
        window.addEventListener('touchend', handleGlobalMouseUp);

        return () => {
            window.removeEventListener('mouseup', handleGlobalMouseUp);
            window.removeEventListener('touchend', handleGlobalMouseUp);
        };
    }, [table, gridId]);

    // Function to handle hiding a column
    function handleHideColumn(header) {
        const visibleColumns = table.getAllLeafColumns().filter(col => col.getIsVisible());
        if (visibleColumns.length > 1) {
            header.column.toggleVisibility();
            if (handleSearchChange) {
                if (efficiencyColumnIds.includes(header.column.id)) {
                    handleSearchChange(header.column.id, { mode: '>', value: '' });
                } else if (dateColumnIds.includes(header.column.id)) {
                    handleSearchChange(header.column.id, { mode: '>=', value: '' });
                } else {
                    handleSearchChange(header.column.id, '');
                }
            }
            setTimeout(() => {
                const newVisibility = table.getState().columnVisibility;
                setColumnVisibility(newVisibility);
                saveColumnVisibility(gridId, newVisibility);
                handleCloseColumnMenu();
            }, 0);
        } else {
            handleCloseColumnMenu();
        }
    }

    const handleRenameColumn = (colId) => {
        const colDef = columnDefs.find(col => col.accessorKey === colId);
        const newName = prompt("Enter new column name:", colDef?.header);
        if (newName) {
            const newColumnNames = { ...columnNames, [colDef.accessorKey]: newName };
            saveColumnNames(gridId, newColumnNames);
            setColumnNames(newColumnNames);
        }
        handleCloseColumnMenu();
    };

    // Used to reset resizing state when reset column width is clicked
    const handleResetWidth = (colId) => {
        const colDef = columnDefs.find(col => col.accessorKey === colId);
        const defaultWidth = colDef?.size || 100;

        // Create new widths object
        const newWidths = {};
        table.getAllLeafColumns().forEach(col => {
            if (col.id === colId) {
                newWidths[col.id] = defaultWidth;
            } else {
                newWidths[col.id] = col.getSize();
            }
        });

        // Update state, local storage, and force table update
        saveColumnWidths(gridId, newWidths);
        setColumnWidths({ ...newWidths });
        setTimeout(() => table.resetColumnSizing(true), 0);
        handleCloseColumnMenu();
    };

    // Reset all columns' widths to their initial values from columnDefs
    const handleResetAllWidths = () => {
        const newWidths = {};
        columnDefs.forEach(col => {
            newWidths[col.accessorKey] = col.size || 100;
        });
        saveColumnWidths(gridId, newWidths); // Save to localStorage
        setColumnWidths({ ...newWidths });   // Update state
        setTimeout(() => table.resetColumnSizing(true), 0); // Force table update
        handleCloseColumnMenu();
    };

    // reset each search term, special case for calculated efficiency and date fields
    const resetSearchTerms = () => {
        const newTerms = {};
        Object.entries(searchTerms).forEach(([key, value]) => {
            if (key === 'Calculated_Efficiency') {
                newTerms[key] = { value: '', mode: '>' };
            } else if (dateColumnIds.includes(key)) {
                newTerms[key] = { value: '', mode: '>=' };
            } else {
                newTerms[key] = '';
            }
        });
        setSearchTerms(newTerms);
        saveOpCodes(gridId, []);
        saveWorkCenterStatus(gridId, '');
    };

    return (
        <TableRow className={className}>
            {/* Spacer cell for expand/collapse column */}
            {prependSpacerCell && (
                <TableCell
                    key="spacer"
                    sx={{
                        width: 56, // Same width as the expand/collapse cell in TableBody
                        backgroundColor: '#ffffff',
                        padding: 0,
                        borderBottom: '1px solid rgba(224, 224, 224, 1)'
                    }}
                />
            )}

            {/* Map visible headers */}
            {/* Table reorderability functionality */}
            {table.getHeaderGroups()[0].headers.filter(header => header.column.getIsVisible()).map(header => ( // displays only the visible columns
                <TableCell
                    key={header.id}
                    draggable={!isResizing}
                    className={draggedColId === header.column.id ? 'dragging-header' : dropTargetColId === header.column.id + '-left' ? 'drop-target-header-left' : dropTargetColId === header.column.id + '-right' ? 'drop-target-header-right' : 'header-cell'}
                    onDragStart={e => {
                        if (isResizing) return; // Prevent drag if resizing
                        e.dataTransfer.setData('colId', header.column.id);
                        setDraggedColId(header.column.id);
                    }}
                    onDragOver={e => {
                        if (isResizing) return;
                        e.preventDefault();
                        const cellRect = e.currentTarget.getBoundingClientRect();
                        const mouseX = e.clientX;
                        const cellMid = cellRect.left + cellRect.width / 2;
                        setDropTargetColId(mouseX < cellMid ? header.column.id + '-left' : header.column.id + '-right');
                    }}
                    onDragEnd={() => {
                        if (isResizing) return;
                        setDraggedColId(null);
                        setDropTargetColId(null);
                    }}
                    onDrop={e => {
                        if (isResizing) return;
                        const draggedColId = e.dataTransfer.getData('colId');
                        if (!draggedColId || draggedColId === header.column.id) {
                            setDraggedColId(null);
                            setDropTargetColId(null);
                            return;
                        }

                        const allCols = table.getAllLeafColumns();
                        const draggedIndex = allCols.findIndex(col => col.id === draggedColId);
                        const hoverIndex = allCols.findIndex(col => col.id === header.column.id);

                        const cellRect = e.currentTarget.getBoundingClientRect();
                        const mouseX = e.clientX;
                        const cellMid = cellRect.left + cellRect.width / 2;

                        // Determine insert index based on mouse position
                        let insertIndex = mouseX < cellMid ? hoverIndex : hoverIndex + 1;

                        // If dragging right, account for removal shifting indices
                        if (insertIndex > draggedIndex) {
                            insertIndex -= 1;
                        }

                        // Prevent no-op and out-of-bounds moves
                        if (
                            insertIndex === draggedIndex ||
                            insertIndex < 0 ||
                            insertIndex > allCols.length - 1
                        ) {
                            setDraggedColId(null);
                            setDropTargetColId(null);
                            return;
                        }
                        const newOrder = [...table.getState().columnOrder];
                        const [movedCol] = newOrder.splice(draggedIndex, 1);
                        newOrder.splice(insertIndex, 0, movedCol);
                        setColumnOrder(newOrder);
                        saveColumnOrder(gridId, newOrder);
                    }}
                    sx={{
                        width: header.getSize(),
                        maxWidth: header.getSize(),
                        minWidth: 30,
                        position: 'relative',
                        userSelect: 'none',
                        backgroundColor: '#ffffff',
                        padding: '10px 24px 10px 10px', // Increased right padding for more space around the button
                        overflow: 'hidden',
                        '&:hover .header-icon-wrapper': { // handles mouse hovering over the header
                            width: '20px',
                            opacity: 1, // Show icon on hover
                        },
                    }}
                >
                    <Box className="header-content" display="flex" alignItems="center" justifyContent="space-between" sx={{ maxWidth: '100%', minWidth: 0 }}>
                        <Box sx={{ flex: '1 1 auto', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} // column header label
                        >
                            {flexRender(header.column.columnDef.header, header.getContext())}
                        </Box>
                        <Box
                            className="header-icon-wrapper"
                            sx={{
                                flex: '0 0 auto',
                                opacity: (header.column.getIsResizing() || (Boolean(columnMenuAnchor) && columngMenuId === header.column.id)) ? 1 : 0, // Show icon when resizing no matter where mouse is
                                width: (header.column.getIsResizing() || (Boolean(columnMenuAnchor) && columngMenuId === header.column.id)) ? '20px' : 0, // Once icon is not visible, it shrinks out of the way so that the text can regain that spacing
                                overflow: 'visible', // Allow button to be fully clickable
                            }}
                        >
                            <IconButton className="header-menu-btn" size="small" onClick={(e) => handleOpenColumnMenu(e, header.column.id)}>
                                <MoreVert fontSize="small" // vertical dots icon for menu
                                />
                            </IconButton>
                        </Box>
                    </Box>

                    {/* Column menu */}
                    {columngMenuId === header.column.id && ( // 3 dot drop down menu
                        <Menu
                            anchorEl={columnMenuAnchor}
                            open={Boolean(columnMenuAnchor)}
                            onClose={handleCloseColumnMenu}
                        >
                            <MenuItem // show column dropdown button
                                onClick={() => { handleRenameColumn(header.column.id); }}
                            >
                                <Edit className='menu-icons' fontSize="small" style={{ marginRight: 8 }} /> Rename Column
                            </MenuItem>
                            <MenuItem // hide column dropdown button
                                onClick={() => handleHideColumn(header)}
                                disabled={table.getAllLeafColumns().filter(col => col.getIsVisible()).length <= 1}
                            >
                                <VisibilityOff className='menu-icons' fontSize="small" style={{ marginRight: 8 }} /> Hide Column
                            </MenuItem>
                            <MenuItem // reset width dropdown button
                                onClick={() => handleResetWidth(header.column.id)}
                            >
                                <Undo fontSize="small" className='menu-icons' style={{ marginRight: 8 }} /> Reset Width
                            </MenuItem>
                            <MenuItem // reset ALL widths dropdown button
                                onClick={handleResetAllWidths}
                            >
                                <RestartAlt fontSize="small" className='menu-icons' style={{ marginRight: 8 }} /> Reset All Widths
                            </MenuItem>
                            {searchTerms && setSearchTerms && ( // logic to see if search terms was passed into function (has search row below)
                                <MenuItem // reset All search terms dropdown button
                                    onClick={() => {
                                        resetSearchTerms();
                                        handleCloseColumnMenu();
                                    }}
                                >
                                    <SearchOff fontSize="small" className='menu-icons' style={{ marginRight: 8 }} /> Clear All search terms
                                </MenuItem>
                            )}
                            <MenuItem // manage columns dropdown button - launches popover
                                onClick={() => {
                                    const anchor = columnMenuAnchor; // save before closing the menu
                                    handleCloseColumnMenu();
                                    setTimeout(() => {
                                        const rect = anchor.getBoundingClientRect();
                                        setPopoverCoords({ top: rect.top, left: rect.left });
                                        setShowManageColumns(true);
                                    }, 0); // defer until next event loop tick
                                }}
                            >
                                <ViewColumn className='menu-icons' fontSize="small" style={{ marginRight: 8 }} /> Manage Columns
                            </MenuItem>
                        </Menu>
                    )}

                    {/* Resizer */}
                    {header.column.getCanResize() && (
                        <div
                            className="column-resizer-wrapper"
                            onMouseEnter={() => setIsResizing(true)}
                            onMouseLeave={() => setIsResizing(false)}
                            onMouseDown={e => {
                                resizingRef.current = true;
                                header.getResizeHandler()(e);
                            }}
                            onTouchStart={e => {
                                resizingRef.current = true;
                                header.getResizeHandler()(e);
                            }}
                            style={{ cursor: 'col-resize' }}
                        >
                            <div
                                className="column-resizer"
                                {...{
                                    onMouseDown: header.getResizeHandler(),
                                    onTouchStart: header.getResizeHandler(),
                                }}
                                style={{
                                    position: 'absolute',
                                    top: 0,
                                    left: '50%',
                                    transform: 'translateX(-50%)',
                                    width: '2px',
                                    height: '100%',
                                    borderRadius: '5px',
                                    backgroundColor: header.column.getIsResizing() ? '#1565c0' : undefined,
                                    transition: 'width 0.2s, background-color 0.2s',
                                    cursor: 'col-resize',
                                    zIndex: 1,
                                }}
                            />
                        </div>
                    )}
                </TableCell>
            ))}
        </TableRow>
    );
}
