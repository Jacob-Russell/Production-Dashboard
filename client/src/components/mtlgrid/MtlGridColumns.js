import { Tooltip, Box } from '@mui/material';
import { formatDate } from '../../utils/helpers.js';

// Columns in Mtl Grid 
/**
 * Column definitions for the Material Grid component.
 *
 * Each object in the array represents a column configuration for a data grid, including:
 * - `accessorKey`: The key to access the corresponding data field.
 * - `header`: The column header label.
 * - `size`: The width of the column.
 * - `cell` (optional): A custom cell renderer function for displaying or formatting cell content.
 *
 * Special columns:
 * - 'JobMtl_Description' uses a Tooltip and Box for displaying long text with ellipsis and tooltip on hover.
 * - 'JobMtl_ReqDate' and 'Calculated_NextDate' use a date formatting function.
 * - 'JobMtl_BackFlush' and 'Part_NonStock' display a read-only checkbox based on boolean value.
 *
 * @type {Array<Object>}
 */
export const columnDefs = [
  { accessorKey: 'JobMtl_AssemblySeq', header: 'Asm', size: 30 },
  { accessorKey: 'JobMtl_MtlSeq', header: 'Mtl Seq', size: 50 },
  { accessorKey: 'JobMtl_PartNum', header: 'Part', size: 110 },
  {
    accessorKey: 'JobMtl_Description', header: 'Desc', size: 500, cell: info => (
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
              overflowWrap: 'break-word', // helps with long text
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
  { accessorKey: 'JobMtl_RequiredQty', header: 'Req Qty', size: 50 },
  { accessorKey: 'JobMtl_IssuedQty', header: 'Issued Qty', size: 70 },
  { accessorKey: 'JobMtl_ReqDate', header: 'Req Date', size: 65, cell: info => (formatDate(info.getValue())) },
  {
    accessorKey: 'JobMtl_BackFlush', header: 'Back Flush', size: 70, cell: info => (
      <input
        type="checkbox"
        checked={info.getValue() === true}
        readOnly
        tabIndex={-1}
      />
    )
  },
  {
    accessorKey: 'Part_NonStock', header: 'Non-Stock Item', size: 100, cell: info => (
      <input
        type="checkbox"
        checked={info.getValue() === true}
        readOnly
        tabIndex={-1}
      />
    )
  },
  { accessorKey: 'Calculated_NextPO', header: 'Next PO', size: 60 },
  { accessorKey: 'Calculated_NextDate', header: 'Next Delivery', size: 335, cell: info => (formatDate(info.getValue())) },
];

// inital column visibility state if no local storage is found
export const colVisibility = {
  JobMtl_AssemblySeq: true,
  JobMtl_MtlSeq: true,
  JobMtl_PartNum: true,
  JobMtl_Description: true,
  JobMtl_RequiredQty: true,
  JobMtl_IssuedQty: true,
  JobMtl_ReqDate: true,
  JobMtl_BackFlush: true,
  Part_NonStock: true,
  Calculated_NextPO: true,
  Calculated_NextDate: true,
};