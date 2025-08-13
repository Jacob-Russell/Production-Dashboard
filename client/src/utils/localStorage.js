/**
 * @module utils/localStorage
 * @description Functions for interacting with localStorage for persistence
 */

// gridId is either prodDashGrid or mtlGrid
// these are used to determine which local storage keys to use

function getStorageKey(gridId, type) {
    return `${gridId}-${type}`;
}

export function saveColumnWidths(gridId, widths) {
    console.log(`Saving column widths for grid ${gridId}:`, widths);
    localStorage.setItem(getStorageKey(gridId, 'widths'), JSON.stringify(widths));
}

export function getColumnWidths(gridId) {
    console.log(`Retrieving column widths for grid ${gridId}`);
    const data = localStorage.getItem(getStorageKey(gridId, 'widths'));
    return data ? JSON.parse(data) : [];
}

export function saveColumnVisibility(gridId, visibility) {
    console.log(`Saving column visibility for grid ${gridId}:`, visibility);
    localStorage.setItem(getStorageKey(gridId, 'visibility'), JSON.stringify(visibility));
    window.dispatchEvent(new Event('columnVisibilityChanged')); // used by side panel to refresh
}

export function getColumnVisibility(gridId) {
    console.log(`Retrieving column visibility for grid ${gridId}`);
    const data = localStorage.getItem(getStorageKey(gridId, 'visibility'));
    return data ? JSON.parse(data) : {};
}

export function saveColumnOrder(gridId, order) {
    console.log(`Saving column order for grid ${gridId}:`, order);
    localStorage.setItem(getStorageKey(gridId, 'order'), JSON.stringify(order));
    window.dispatchEvent(new Event('columnOrderChanged')); // used by side panel to refresh
}

export function getColumnOrder(gridId) {
    console.log(`Retrieving column order for grid ${gridId}`);
    const data = localStorage.getItem(getStorageKey(gridId, 'order'));
    return data ? JSON.parse(data) : [];
}

export function savePaginationPageSize(gridId, pageSize) {
    console.log(`Saving pagination page size for grid ${gridId}:`, pageSize);
    localStorage.setItem(getStorageKey(gridId, 'paginationPageSize'), JSON.stringify(pageSize));
}

export function getPaginationPageSize(gridId) {
    console.log(`Retrieving pagination page size for grid ${gridId}`);
    const data = localStorage.getItem(getStorageKey(gridId, 'paginationPageSize'));
    return data ? JSON.parse(data) : 15; // Default to 15 if not set
}

export function saveColumnNames(gridId, columnNames) {
    console.log(`Saving column names for grid ${gridId}:`, columnNames);
    localStorage.setItem(getStorageKey(gridId, 'columnNames'), JSON.stringify(columnNames));
}

export function getColumnNames(gridId) {
    console.log(`Retrieving column names for grid ${gridId}`);
    const data = localStorage.getItem(getStorageKey(gridId, 'columnNames'));
    return data ? JSON.parse(data) : {};
}

export function saveWorkCenterStatus(gridId, status) {
    console.log(`Saving work center status for grid ${gridId}:`, status);
    localStorage.setItem(getStorageKey(gridId, 'workCenterStatus'), JSON.stringify(status));
}

export function getWorkCenterStatus(gridId) {
    console.log(`Retrieving work center status for grid ${gridId}`);
    const data = localStorage.getItem(getStorageKey(gridId, 'workCenterStatus'));
    return data ? JSON.parse(data) : '';
}

export function saveOpCodes(gridId, opCodes) {
    console.log(`Saving operation codes for grid ${gridId}:`, opCodes);
    localStorage.setItem(getStorageKey(gridId, 'opCodes'), JSON.stringify(opCodes));
}

export function getOpCodes(gridId) {
    console.log(`Retrieving operation codes for grid ${gridId}`);
    const data = localStorage.getItem(getStorageKey(gridId, 'opCodes'));
    return data ? JSON.parse(data) : [];
}
