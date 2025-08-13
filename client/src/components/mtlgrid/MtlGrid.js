import React, { useMemo, useState, useEffect } from 'react';
import {
  Box,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
} from '@mui/material';
import { useReactTable, getCoreRowModel, getFilteredRowModel, flexRender } from '@tanstack/react-table';
import { getCellClassName } from '../../utils/helpers';
import { ColumnPopover } from '../ColumnPopover';
import { StickyHeaderRow } from '../StickyHeaderRow';
import { columnDefs, colVisibility } from './MtlGridColumns'
import {
  getColumnWidths,
  getColumnVisibility,
  getColumnOrder,
  getColumnNames,
  saveColumnNames,
} from '../../utils/localStorage.js';

export default function MtlGrid({
  unissuedMtlData = [],
  isLoadingMtlGrid,
  selectedRow,
}) {
  const gridId = 'mtlGrid';

  // holds boolean to show popover
  const [showManageColumns, setShowManageColumns] = useState(false);
  // the coords at which the popover will render initially
  const [popoverCoords, setPopoverCoords] = useState({ top: 100, left: 100 });
  // holds the column order
  const [columnOrder, setColumnOrder] = useState(
    columnDefs.map(col => col.accessorKey || col.id)
  );
  // holds the column widths
  const [columnWidths, setColumnWidths] = useState(
    Object.fromEntries(columnDefs.map(col => [col.accessorKey, col.size || 100]))
  );
  // holds the column visibility state
  const [columnVisibility, setColumnVisibility] = useState(colVisibility);

  // --- Column names state for renaming columns ---
  const [columnNames, setColumnNames] = useState(() => {
    const saved = getColumnNames(gridId);
    if (Object.keys(saved).length) return saved;
    return columnDefs.reduce((acc, col) => {
      acc[col.accessorKey] = col.header || col.id;
      return acc;
    }, {});
  });

  // Save column names to localStorage whenever they change
  useEffect(() => {
    saveColumnNames(gridId, columnNames);
  }, [columnNames]);

  // Memoize column definitions to avoid unnecessary recalculations
  const derivedColumnDefs = useMemo(() => {
    return columnDefs.map(col => ({
      ...col,
      header: columnNames[col.accessorKey] || col.header || col.id,
      size: columnWidths[col.accessorKey] !== undefined
        ? columnWidths[col.accessorKey]
        : col.size || 100,
    }));
  }, [columnWidths, columnNames]);

  // set up initial states from local storage
  useEffect(() => {
    const savedWidths = getColumnWidths(gridId);
    const savedVisibility = getColumnVisibility(gridId);
    const savedOrder = getColumnOrder(gridId);
    const savedNames = getColumnNames(gridId);

    if (savedOrder.length) setColumnOrder(savedOrder);
    if (savedWidths && Object.keys(savedWidths).length) setColumnWidths(savedWidths);
    if (Object.keys(savedVisibility).length) setColumnVisibility(savedVisibility);
    if (Object.keys(savedNames).length) setColumnNames(savedNames);
  }, []);

  // Holds all of the reactTable initial settings
  const table = useReactTable({
    data: unissuedMtlData,
    columns: derivedColumnDefs,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    state: {
      columnOrder,
      columnWidths,
      columnVisibility,
    },
    onColumnOrderChange: setColumnOrder,
    onColumnVisibilityChange: setColumnVisibility,
    onColumnWidthsChange: setColumnWidths,
    autoResetPageIndex: false,
    columnResizeMode: 'onChange',
    enableColumnResizing: true,
    initialState: {
      columnVisibility: colVisibility,
      columnWidths: columnDefs.map(col => col.size || 100),
    }
  });

  return (
    <Box sx={{ width: '100%' }}>
      <TableContainer component={Paper} sx={{ height: 200, overflowX: 'auto' }}>
        <Table stickyHeader sx={{ minWidth: 'fit-content', width: 'fit-content', tableLayout: 'fixed' }} aria-label="mtl table">
          <TableHead >
            <StickyHeaderRow
              className="mtl-grid-sticky-header"
              table={table}
              gridId={gridId}
              setPopoverCoords={setPopoverCoords}
              setColumnOrder={setColumnOrder}
              setColumnWidths={setColumnWidths}
              setColumnVisibility={setColumnVisibility}
              setShowManageColumns={setShowManageColumns}
              columnDefs={columnDefs}
              columnNames={columnNames}
              setColumnNames={setColumnNames}
            />
          </TableHead>

          <TableBody>
            {isLoadingMtlGrid.status ? (
              <TableRow className='no-hover-tablerow'>
                <TableCell colSpan={columnDefs.length} align="center">
                  {isLoadingMtlGrid.message}
                </TableCell>
              </TableRow>
            ) : (table.getFilteredRowModel().rows.length === 0 && selectedRow) ? (
              <TableRow className='no-hover-tablerow'>
                <TableCell colSpan={columnDefs.length} align="center">
                  No entries found.
                </TableCell>
              </TableRow>
            ) : (
              table.getFilteredRowModel().rows.map((row, index) => (
                <TableRow key={`${row.original.JobMtl_MtlSeq}-${row.original.Calculated_NextDate}-${index}`}>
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
                        padding: '14px 10px 14px 10px',
                      }}
                    >
                      {flexRender(
                        cell.column.columnDef.cell ?? cell.column.columnDef.header,
                        cell.getContext()
                      )}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>
      <ColumnPopover
        table={table}
        open={showManageColumns}
        onClose={() => setShowManageColumns(false)}
        initialPosition={popoverCoords}
        setColumnVisibility={setColumnVisibility}
        gridId={gridId}
      />
    </Box>
  );
}