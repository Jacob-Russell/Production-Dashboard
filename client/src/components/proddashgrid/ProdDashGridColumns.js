import { Tooltip, Box} from '@mui/material';
import { formatDate, formatPercent, formatHours } from '../../utils/helpers.js';
import { EditableCell } from './EditableCell.js';

// Column IDs for dropdowns without any special features
export const standardDropDownColumnIds = [
  'Calculated_WorkcenterStatus', // Workcenter Status
];

// Column IDs for cells that can be edited
export const editableCellColumns = [
  'JobOper_Character01', // Comment
  'JobOper_ShortChar01', // Status Code
];

// Column IDs for dropdown menus that have multi-select capabilities
export const multiSelectColumnIds = [
  "JobOper_OpCode",
  "JobOper_ShortChar01", // status Code
];

// Column IDs for efficiency-related columns
export const efficiencyColumnIds = [
  'Calculated_Efficiency',
];

// IDs of the columns with date fields that need formatting
export const dateColumnIds = [
  'JobOper_StartDate',
  'JobOper_DueDate',
  'JobOper_LastLaborDate',
  'JobHead_TravelerLastPrinted'
];

// IDs of the columns with checkboxes
export const checkboxColumnIds = [
  'JobHead_CheckBox01',
  'JobHead_CheckBox02',
  'Calculated_OpIssuedComplete',
];

export const commentColumnIds = [
  'JobOper_Character01', // Comment
  'Calculated_PrevComment', // Previous Comment
  'JobHead_KittingNotes_c', // Kitting Notes
];

// All columns regardless of visibility
// Holds the initial size of all columns
export function getColumnDefs(setSelectedRow) {
  return [
    { accessorKey: 'Calculated_Priority', header: 'Priority', minSize: 20, size: 56 },
    { accessorKey: 'JobOper_StartDate', header: 'Start Date', cell: info => formatDate(info.getValue()), size: 150, minSize: 130, },
    { accessorKey: 'JobOper_DueDate', header: 'Due Date', cell: info => formatDate(info.getValue()), size: 150, minSize: 130, },
    {
      accessorKey: 'JobHead_JobNum', header: 'Job', cell: info => ( // Links to ERP job entry page
        <a
          href={`https://www.bing.com/search?q=${info.getValue()}`}
          target="_blank"
          rel="noopener noreferrer"
        >
          {info.getValue()}
        </a>
      ), size: 80
    },
    { accessorKey: 'JobHead_PartNum', header: 'Part', size: 65 },
    { accessorKey: 'JobHead_RevisionNum', header: 'Part Rev', size: 60 },
    { accessorKey: 'JobOper_AssemblySeq', header: 'Asm', size: 50 },
    { accessorKey: 'JobOper_EstProdHours', header: 'Est Hrs', size: 60, cell: info => formatHours(info.getValue()) },
    { accessorKey: 'Calculated_ActHrs', header: 'Act Hrs', size: 60, cell: info => formatHours(info.getValue()) },
    { accessorKey: 'JobOper_RunQty', header: 'Run Qty', size: 50 },
    { accessorKey: 'JobOper_QtyCompleted', header: 'Qty Comp', size: 63 },
    { accessorKey: 'Calculated_ActiveEmps', header: 'Active Emp', size: 80 },
    { accessorKey: 'JobOper_OpCode', header: 'Op Code', size: 140, minSize: 140 },
    {
      accessorKey: 'JobOper_Character01',
      header: 'Comment',
      cell: (info) => (
        <EditableCell
          info={info}
          setSelectedRow={setSelectedRow}
          tooltip={true} // show a tooltip when hovering
          allCaps={false} // do not convert to all caps as you type
        />
      ),
      size: 215
    },
    {
      accessorKey: 'JobOper_ShortChar01',
      header: 'Status Code',
      size: 220,
      minSize: 220,
      cell: (info) => (
        <EditableCell
          info={info}
          setSelectedRow={setSelectedRow}
          tooltip={false} // do not show a tooltip
          allCaps={true} // convert to all caps as you type
        />
      )
    },
    //
    // The following columns are initially hidden but can be toggled in the Manage Columns menu:
    // 
    { accessorKey: 'JobHead_TravelerLastPrinted', header: 'Last Printed', size: 150, minSize: 130, cell: info => formatDate(info.getValue()) },
    { accessorKey: 'Calculated_PREVOP', header: 'Prev Op', size: 70 },
    { accessorKey: 'Calculated_PrevOpStatus', header: 'Prev Op Status', size: 100 },
    {
      accessorKey: 'Calculated_PrevComment', header: 'Prev Comment', size: 300, cell: info => (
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
          <Box
            sx={{
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              display: 'block',
              maxWidth: '100%',
              whiteSpace: 'nowrap',
            }}
          >
            {info.getValue()}
          </Box>
        </Tooltip>
      )
    },
    { accessorKey: 'JobOper_Machines', header: 'Builders Required', size: 115 },
    { accessorKey: 'Calculated_Customer', header: 'Customer', size: 80 },
    { accessorKey: 'JobHead_QtyCompleted', header: 'Job Qty Completed', size: 130 },
    {
      accessorKey: 'JobHead_CheckBox01', header: 'Kitted', size: 130, minSize: 100, cell: info => (
        <input
          type="checkbox"
          checked={info.getValue() === true}
          readOnly
          tabIndex={-1} // Prevents focus issues with checkboxes in the grid
        />
      )
    },
    {
      accessorKey: 'JobHead_CheckBox02', header: 'Ready', size: 130, minSize: 100, cell: info => (
        <input
          type="checkbox"
          checked={info.getValue() === true}
          readOnly
          tabIndex={-1} // Prevents focus issues with checkboxes in the grid
        />
      )
    },
    {
      accessorKey: 'JobHead_KittingNotes_c', header: 'Kitting Notes', size: 300, cell: info => (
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
          <Box
            sx={{
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              display: 'block',
              maxWidth: '100%',
              whiteSpace: 'nowrap',
            }}
          >
            {info.getValue()}
          </Box>
        </Tooltip>
      )
    }, // Kitting Notes
    { accessorKey: 'JobOper_LastLaborDate', header: 'Last Labor Date', size: 220, minSize: 130, cell: info => formatDate(info.getValue()) },
    { accessorKey: 'Calculated_MinutesPerUnit', header: 'Min Per Unit', size: 80 },
    { accessorKey: 'Calculated_LastLaborComment', header: 'Last Labor Comment', size: 140 },
    { accessorKey: 'Calculated_Efficiency', header: 'Efficiency', size: 200, minSize: 130, cell: info => formatPercent(info.getValue()) },
    {
      accessorKey: 'Calculated_OpIssuedComplete', header: 'Op Issued Complete', size: 130, minSize: 80, cell: info => (
        <input
          type="checkbox"
          checked={info.getValue() === true}
          readOnly
          tabIndex={-1} // Prevents focus issues with checkboxes in the grid
        />
      )
    },
    { accessorKey: 'Calculated_WorkcenterStatus', header: 'Workcenter Status', minSize: 80, size: 140 }, // Workcenter Status
  ];
}

// Initial column visibility settings
// Sets which columns are visible/hidden by default
export const colVisibility = { 
  // visible columns
  Calculated_Priority: true,
  JobOper_StartDate: true,
  JobOper_DueDate: true,
  JobHead_JobNum: true,
  JobHead_PartNum: true,
  JobHead_RevisionNum: true,
  JobOper_AssemblySeq: true,
  JobOper_EstProdHours: true,
  Calculated_ActHrs: true,
  JobOper_RunQty: true,
  JobOper_QtyCompleted: true,
  Calculated_ActiveEmps: true,
  JobOper_OpCode: true,
  JobOper_Character01: true,
  JobOper_ShortChar01: true,

  // hidden columns, also in side panel
  JobHead_TravelerLastPrinted: false,
  JobOper_Machines: false,
  JobOper_LastLaborDate: false,
  Calculated_LastLaborComment: false,
  Calculated_PREVOP: false,
  Calculated_PrevOpStatus: false,
  Calculated_PrevComment: false,
  Calculated_MinutesPerUnit: false,
  Calculated_Efficiency: false,
  Calculated_Customer: false,
  JobHead_CheckBox01: false,
  JobHead_CheckBox02: false,
  Calculated_OpIssuedComplete: false,
  JobHead_QtyCompleted: false,
  JobHead_KittingNotes_c: false,
  Calculated_WorkcenterStatus: false,
}