import React, { useEffect, useState } from 'react';
import { commentColumnIds, checkboxColumnIds, getColumnDefs } from './proddashgrid/ProdDashGridColumns';
import { getColumnOrder } from '../utils/localStorage';

const allColumns = getColumnDefs();

function getOrderedColumns(gridId) {
  const savedOrder = getColumnOrder(gridId);
  if (!savedOrder || savedOrder.length === 0) return allColumns;
  const columnMap = Object.fromEntries(allColumns.map(col => [col.accessorKey, col]));
  const ordered = savedOrder.map(key => columnMap[key]).filter(Boolean);
  const remaining = allColumns.filter(col => !savedOrder.includes(col.accessorKey));
  return [...ordered, ...remaining];
}

const SidePanel = ({ selectedRow, formatDate, formatPercent, hiddenStatus, gridId = 'prodDashGrid' }) => {
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    const handler = () => setRefreshKey(k => k + 1);
    window.addEventListener('columnOrderChanged', handler);
    return () => window.removeEventListener('columnOrderChanged', handler);
  }, []);

  const formatValue = (value, columnKey) => {
    if (value === null || value === undefined) return '';
    value = value?.toString().trim();
    if (columnKey.includes('Date')) {
      return formatDate(value) || '';
    } else if (columnKey.includes('Efficiency') || columnKey.includes('Percent')) {
      return formatPercent(value) || '';
    }
    return value;
  };

  const orderedColumns = getOrderedColumns(gridId);

  return (
    <div className="side-panel" hidden={hiddenStatus}>
      <h2>All Row Info</h2>
      <div className="side-panel-content">
        {/* Checkbox Group */}
        <div className="checkbox-group">
          {orderedColumns
            .filter(column => checkboxColumnIds.includes(column.accessorKey))
            .map(column => {
              const value = selectedRow?.[column.accessorKey];
              return (
                <div
                  key={column.accessorKey}
                  className="side-panel-item"
                >
                  <input
                    type="checkbox"
                    id={column.accessorKey}
                    placeholder=" "
                    readOnly
                    checked={!!value}
                  />
                  <label htmlFor={column.accessorKey}>{column.header}</label>
                </div>
              );
            })}
        </div>

        {/* Regular and Comment Fields */}
        {orderedColumns
          .filter(column => !checkboxColumnIds.includes(column.accessorKey))
          .map(column => {
            const value = selectedRow?.[column.accessorKey];
            const isComment = commentColumnIds.includes(column.accessorKey);
            const displayValue = formatValue(value, column.accessorKey);

            return (
              <div
                key={column.accessorKey}
                className="side-panel-item"
              >
                <div className="floating-label-input">
                  {isComment ? (
                    <textarea
                      id={column.accessorKey}
                      placeholder=" "
                      readOnly
                      value={displayValue}
                    />
                  ) : (
                    <input
                      type="text"
                      id={column.accessorKey}
                      placeholder=" "
                      readOnly
                      value={displayValue}
                    />
                  )}
                  <label htmlFor={column.accessorKey}>{column.header}</label>
                </div>
              </div>
            );
          })}
      </div>
    </div>
  );
};

export default SidePanel;