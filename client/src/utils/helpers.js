/* 
    helpers.js contains all of the different helper methods used in App.js
*/

// Formats date strings to MM/DD/YYYY for displaying in grid
export const formatDate = (dateString) => {
  if (!dateString) return '';
  const date = new Date(dateString);
  if (isNaN(date)) return '';
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const year = date.getFullYear();
  return `${month}/${day}/${year}`;
};

// function to extract the date from a date string - used in comparison filters
export function extractDate(dateString) {
  // Handles both 'YYYY-MM-DD' and 'YYYY-MM-DDTHH:mm:ss...' formats
  if (!dateString) return '';
  return dateString.slice(0, 10);
}

// Format timer as MM:SS
export const formatTimer = (secs) => {
  const m = String(Math.floor(secs / 60)).padStart(2, '0');
  const s = String(secs % 60).padStart(2, '0');
  return `${m}:${s}`;
};

// Format percentage from 0.3042 to 30.42%
export const formatPercent = (rawPercentage) => {
  let per = parseFloat(rawPercentage);
  if (isNaN(per)) return '';
  per = per * 100;
  let rounded = Math.round(per * 100) / 100;
  rounded = Number(rounded).toFixed(2) + ' %';
  return rounded;
}

// Format hours to two decimal places
export const formatHours = (rawHours) => {
  let hrs = parseFloat(rawHours);
  if (isNaN(hrs)) return '';
  let rounded = Math.round(hrs * 100) / 100; // Slide to the left, take it aROUND town to the nearest whole num, slide to the right y'all. Perfect!
  rounded = Number(rounded).toFixed(2);
  return rounded;
}

// Sorts the data on Calculated_Priority then JobOper_StartDate, and then JobOper_JobNum
export const sortOnPSDJ = (data) => {
  return data.slice().sort((a, b) => {
    const priA = Number(a.Calculated_Priority);
    const priB = Number(b.Calculated_Priority);
    if (priA !== priB) return priA - priB;
    const dateA = new Date(a.JobOper_StartDate);
    const dateB = new Date(b.JobOper_StartDate);
    if (dateA - dateB !== 0) return dateA - dateB;
    if (a.JobOper_JobNum < b.JobOper_JobNum) return -1;
    if (a.JobOper_JobNum > b.JobOper_JobNum) return 1;
    return 0;
  });
};

// Returns CSS class name based on job status color code
export const getRowClass = (shortChar01) => {
  switch ((shortChar01 ?? '').trim().toUpperCase()) {
    case 'SMALL-HARNESS': return 'small-harness-row';
    case 'GRAY': return 'gray-row';
    case 'LARGE-HARNESS': return 'large-harness-row';
    case 'PARTS': return 'parts-row';
    case 'BLUE': return 'blue-row';
    case 'PINK': return 'pink-row';
    case 'GREEN': return 'green-row';
    case 'HELP':
    case 'HELP ENGINEERING': return 'help-row';
    case 'HOT': return 'hot-row';
    case 'NEW': return 'new-row';
    case 'BROWN': return 'brown-row';
    case 'YELLOW': return 'yellow-row';
    default: return '';
  }
};

// controls the specific rules and conditions for highlighting each cell/column/row
export const getCellClassName = (cell, row) => {
  const opCodeHighlightColumns = [
    'JobHead_PartNum',
    'JobOper_Character01',
    'JobOper_ShortChar01',
  ];

  // logic to return class name to highlight opCodeHighlightColumns 
  if (opCodeHighlightColumns.includes(cell.column.id)) { // The rows we want to highlight
    return getRowClass(row.original.JobOper_ShortChar01); // Method to return row specific color
  }

  // Calculated_ActHrs > JobOper_EstProdHours = Error highlight
  if (cell.column.id === 'Calculated_ActHrs' || cell.column.id === 'JobOper_EstProdHours') { // The two rows we want to highlight
    if (row.original.Calculated_ActHrs > row.original.JobOper_EstProdHours) { // The conditional check we are making
      return 'ERROR_Row'; // ERROR
    } 
  }

  // JobOper_QtyCompleted > 100 = OK
  if (cell.column.id === 'JobOper_QtyCompleted' || cell.column.id === 'JobOper_RunQty') {
    if (row.original.JobOper_QtyCompleted > 100) {
      return 'OK_Row'; // OK
    }
  }

  // JobHead_QtyCompleted > 0
  if (cell.column.id === 'JobHead_QtyCompleted') {
    if (row.original.JobHead_QtyCompleted > 0) {
      return 'OK_Row'; // OK
    }
  }

  // Calculated_Efficiency > 100% is Good, < 100% bad unless 0
  if (cell.column.id === 'Calculated_Efficiency') {
    if (row.original.Calculated_Efficiency === 0) return;
    else if (row.original.Calculated_Efficiency > 1) {
      return 'OK_Row';
    } else if (row.original.Calculated_Efficiency ) {
      return 'ERROR_Row';
    }
  }

  // JobOper_Machines > 1
  if (cell.column.id === 'JobOper_Machines') {
    if (row.original.JobOper_Machines > 1) {
      return 'HIGHLIGHT_Row';
    }
  }



  return '';
}