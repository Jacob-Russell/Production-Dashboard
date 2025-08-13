import React, { useState } from 'react';
import { TableRow, TableCell, Box, Menu, MenuItem, FormControl, Select, Chip } from '@mui/material';
import { multiSelectColumnIds, standardDropDownColumnIds } from './ProdDashGridColumns';
import { saveOpCodes, saveWorkCenterStatus } from '../../utils/localStorage';

export const StickySearchRow = ({
  table,
  checkboxColumnIds,
  dateColumnIds,
  efficiencyColumnIds,
  searchTerms,
  handleSearchChange,
  prependSpacerCell,
  isLoadingOpCodes,
  isLoadingStatusCodes,
  dropDownSources,
  gridId
}) => {
  const [standardDropdownFilterMenuAnchor, setStandardDropdownFilterMenuAnchor] = useState(null); // Anchor for standard dropdown filter menu
  const [standardDropdownFilterColumnId, setStandardDropdownFilterColumnId] = useState(null); // Column ID for standard dropdown filter
  const [efficiencyFilterMenuAnchor, setEfficiencyFilterMenuAnchor] = useState(null); // Anchor for efficiency filter menu
  const [checkboxFilterMenuAnchor, setCheckboxFilterMenuAnchor] = useState(null); // Anchor for checkbox filter menu
  const [checkboxFilterColumnId, setCheckboxFilterColumnId] = useState(null); // Column ID for checkbox filter
  const [dateFilterMenuAnchor, setDateFilterMenuAnchor] = useState(null); // Anchor for date filter menu
  const [dateFilterColumnId, setDateFilterColumnId] = useState(null); // Column ID for date filter

  // Set new mode for efficiency filter
  const setEfficiencyFilterMode = (colId, mode) => {
    const currentValue = searchTerms[colId]?.value || '';
    handleSearchChange(colId, { value: currentValue, mode });
    setEfficiencyFilterMenuAnchor(null);
  };

  // handles when a status code mode is changed
  const handleStatusCodeModeChange = (colId, mode) => {
    const currentValue = Array.isArray(searchTerms[colId]?.value)
      ? searchTerms[colId]?.value || []
      : Array.isArray(searchTerms[colId])
        ? searchTerms[colId]
        : [];

    handleSearchChange(colId, { value: currentValue, mode });
  };

  // handles when a checkbox filter is changed
  const handleCheckboxFilterChange = (columnId, val) => {
    handleSearchChange(columnId, val);
    setCheckboxFilterMenuAnchor(null);
    setCheckboxFilterColumnId(null);
  };

  // handles when a standard dropdown filter is changed
  const handleStandardDropdownFilterChange = (columnId, val) => {
    handleSearchChange(columnId, val);
    setStandardDropdownFilterMenuAnchor(null);
    setStandardDropdownFilterColumnId(null);
  };

  // Set new mode for date filters
  const setDateFilterMode = (colId, mode) => {
    const currentValue = typeof searchTerms[colId] === 'object' ? searchTerms[colId]?.value || '' : '';
    handleSearchChange(colId, { value: currentValue, mode });
    setDateFilterMenuAnchor(null);
    setDateFilterColumnId(null);
  };

  // Map column IDs to their loading state objects
  // use for dropdowns that needed a BAQ to fetch their options
  const loadingStateMap = {
    JobOper_OpCode: isLoadingOpCodes,
    JobOper_ShortChar01: isLoadingStatusCodes,
    // Add more mappings as needed
  };

  // Helper to get loading state/message for a column
  const getLoadingState = (colId) => loadingStateMap[colId] || null;

  // used to get the option props for dropdowns
  // this is used to get the key, value, and label for each option
  function getOptionProps(option, idx) {
    // Try to use unique fields, fallback to stringified object + index
    let key =
      option.JobOper_OpCode ||
      option.JobOper_ShortChar01 ||
      option.value ||
      option.label ||
      (typeof option === 'string' ? option : JSON.stringify(option)) + '-' + idx;

    let value =
      option.JobOper_OpCode ||
      option.JobOper_ShortChar01 ||
      option.value ||
      option.label ||
      option;

    let label =
      option.JobOper_OpCode ||
      option.JobOper_ShortChar01 ||
      option.label ||
      option.value ||
      (typeof option === 'string' ? option : '');

    return { key, value, label };
  }

  // Define labels for date modes
  const dateModeLabels = {
    '=': 'On',
    '>=': 'On or After',
    '<=': 'On or Before',
  };

  return (
    <TableRow className="prod-dash-sticky-search-row" sx={{ transform: 'translateY(-1px)' }}>
      {/* Prepend spacer cell if flag is true */}
      {prependSpacerCell && ( // spacer is blank and used to align the search row with the table header if there is a MTL Grid dropdown
        <TableCell
          key="spacer"
          style={{
            width: 56,
            backgroundColor: '#ffffff',
            padding: 0,
          }}
        />
      )}

      {/* Dynamic column cells */}
      {table.getHeaderGroups()[0].headers.filter(header => header.column.getIsVisible()).map(header => {
        const colId = header.column.id;

        return (
          <TableCell key={colId} style={{ backgroundColor: '#ffffff', paddingLeft: 8, paddingRight: 23, paddingTop: 7, paddingBottom: 8 }}>
            <div
              className="search-cell-container"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                width: '100%',
                minWidth: 0,
                flexDirection: 'row',
              }}
            >
              {/* Efficiency Filter UI */}
              {efficiencyColumnIds.includes(colId) && (
                <div style={{ display: 'flex', width: '100%', gap: '4px' }}>
                  <FormControl size="small" className="filter-select-form-control" style={{ width: '45%', marginBottom: 0 }}>
                    <Select
                      className="filter-select"
                      value={searchTerms[colId]?.mode || '>'}
                      onChange={e => setEfficiencyFilterMode(colId, e.target.value)}
                      displayEmpty
                      renderValue={selected => selected || '>'}
                      MenuProps={{ PaperProps: { className: 'filter-select-dropdown-paper' } }}
                      style={{ height: '40px' }}
                    >
                      {['>', '>=', '<=', '<'].map(op => (
                        <MenuItem key={op} value={op}>{op}</MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                  <input
                    className='search-input'
                    type="text"
                    value={searchTerms[colId]?.value || ''}
                    onChange={e => handleSearchChange(colId, { value: e.target.value, mode: searchTerms[colId]?.mode || '>' })}
                    placeholder=""
                    style={{ width: '55%', marginBottom: 0 }}
                  />
                </div>
              )}

              {/* Date Filter UI */}
              {dateColumnIds.includes(colId) && (
                <div style={{ display: 'flex', width: '100%', gap: '4px' }}>
                  <FormControl size="small" className="filter-select-form-control" style={{ width: '50%', marginBottom: 0 }}>
                    <Select
                      className="filter-select"
                      value={searchTerms[colId]?.mode || '>='}
                      onChange={e => setDateFilterMode(colId, e.target.value)}
                      displayEmpty
                      renderValue={selected => dateModeLabels[selected] || '>='}
                      MenuProps={{ PaperProps: { className: 'filter-select-dropdown-paper' } }}
                      style={{ height: '40px' }}
                    >
                      {['>=', '=', '<='].map(op => (
                        <MenuItem key={op} value={op}>{dateModeLabels[op]}</MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                  <input
                    className='search-input'
                    type="date"
                    value={searchTerms[colId]?.value || ''}
                    onChange={e => handleSearchChange(colId, { value: e.target.value, mode: searchTerms[colId]?.mode || '>=' })}
                    placeholder=""
                    style={{ width: '50%', marginBottom: 0 }}
                  />
                </div>
              )}

              {/* Status Code: stacked mode selector + multi-select */}
              {colId === "JobOper_ShortChar01" && (
                <div style={{ display: 'flex', width: '100%', gap: '4px' }}>
                  <FormControl size="small" className="filter-select-form-control" style={{ width: '40%', marginBottom: 0, alignSelf: 'center' }}>
                    <Select
                      className="filter-select"
                      value={typeof searchTerms[colId] === 'object' ? searchTerms[colId].mode || '=' : '='}
                      onChange={e => handleStatusCodeModeChange(colId, e.target.value)}
                      displayEmpty
                      renderValue={selected => selected === '=' ? 'Equal' : 'Not Equal'}
                      MenuProps={{ PaperProps: { className: 'filter-select-dropdown-paper' } }}
                      style={{ height: '40px' }}
                    >
                      <MenuItem value="=">Equal</MenuItem>
                      <MenuItem value="!=">Not Equal</MenuItem>
                    </Select>
                  </FormControl>
                  <FormControl className="multi-chip-form-control" size="small" style={{ width: '60%', marginBottom: 0 }}>
                    <Select
                      className="multi-chip-select"
                      labelId={`${colId}-multi-chip-label`}
                      id={`${colId}-multi-chip`}
                      multiple
                      value={typeof searchTerms[colId] === 'object'
                        ? searchTerms[colId]?.value || []
                        : []}
                      onChange={e => {
                        const currentMode = typeof searchTerms[colId] === 'object' ? searchTerms[colId]?.mode || '=' : '=';
                        handleSearchChange(colId, { value: e.target.value, mode: currentMode });
                      }}
                      MenuProps={{ PaperProps: { className: 'filter-select-dropdown-paper' } }}
                      renderValue={selected => (
                        <Box className="multi-chip-container" sx={{
                          display: 'flex',
                          flexWrap: 'wrap',
                          gap: '4px',
                          maxHeight: '80px',
                          overflow: 'auto'
                        }}>
                          {selected.map(val => (
                            <Chip
                              className="multi-chip-chip"
                              key={val}
                              label={val}
                              onDelete={e => {
                                const newSelected = selected.filter(v => v !== val);
                                const currentMode = typeof searchTerms[colId] === 'object' ? searchTerms[colId]?.mode || '=' : '=';
                                handleSearchChange(colId, { value: newSelected, mode: currentMode });
                              }}
                              onMouseDown={e => e.stopPropagation()}
                              size="small"
                              sx={{ margin: '2px 0' }}
                            />
                          ))}
                        </Box>
                      )}
                    >
                      {dropDownSources?.[colId]?.length === 0 && getLoadingState(colId)?.status && (
                        <MenuItem disabled>
                          {getLoadingState(colId).message}
                        </MenuItem>
                      )}
                      {(dropDownSources?.[colId] || []).map((option, idx) => {
                        const { key, value, label } = getOptionProps(option, idx);
                        if (value === undefined || value === null) return null;
                        return (
                          <MenuItem key={key} value={value}>
                            {label}
                          </MenuItem>
                        );
                      })}
                    </Select>
                  </FormControl>
                </div>
              )}

              {/* OpCode Multi-select Dropdown UI - special logic for local storage */}
              {colId === 'JobOper_OpCode' && (
                <FormControl className="multi-chip-form-control" size="small" style={{ width: '100%' }}>
                  <Select
                    className="multi-chip-select"
                    labelId={`${colId}-multi-chip-label`}
                    id={`${colId}-multi-chip`}
                    multiple
                    value={searchTerms[colId] || []}
                    onChange={e => {
                      handleSearchChange(colId, e.target.value);
                      saveOpCodes(gridId, e.target.value);
                    }}
                    MenuProps={{ PaperProps: { className: 'multi-chip-dropdown-paper' } }}
                    renderValue={selected => (
                      <Box className="multi-chip-container" sx={{
                        display: 'flex',
                        flexWrap: 'wrap',
                        gap: '4px',
                        maxHeight: '80px', // This makes it scrollable after ~4 chips
                        overflow: 'auto'
                      }}>
                        {selected.map(val => (
                          <Chip
                            className="multi-chip-chip"
                            key={val}
                            label={val}
                            onDelete={e => {
                              const newSelected = selected.filter(v => v !== val);
                              handleSearchChange(colId, newSelected);
                              saveOpCodes(gridId, newSelected);
                            }}
                            onMouseDown={e => e.stopPropagation()}
                          />
                        ))}
                      </Box>
                    )}
                    style={{ width: '100%' }}
                  >
                    {dropDownSources?.[colId]?.length === 0 && getLoadingState(colId)?.status && (
                      <MenuItem disabled>
                        {getLoadingState(colId).message}
                      </MenuItem>
                    )}
                    {(dropDownSources?.[colId] || []).map((option, idx) => {
                      const { key, value, label } = getOptionProps(option, idx);
                      if (value === undefined || value === null) return null;
                      return (
                        <MenuItem key={key} value={value}>
                          {label}
                        </MenuItem>
                      );
                    })}
                  </Select>
                </FormControl>
              )}

              {/* Standard Dropdown UI */}
              {standardDropDownColumnIds.includes(colId) && (
                <FormControl size="small" className="filter-select-form-control" style={{ width: '100%' }}>
                  <Select
                    className="filter-select"
                    value={searchTerms[colId] || ''}
                    onChange={e => {
                      handleStandardDropdownFilterChange(colId, e.target.value);
                      saveWorkCenterStatus(gridId, e.target.value);
                    }}
                    displayEmpty
                    renderValue={selected => selected || 'No Filter'}
                    MenuProps={{ PaperProps: { className: 'filter-select-dropdown-paper' } }}
                    style={{ width: '100%' }}
                  >
                    <MenuItem value="">No Filter</MenuItem>
                    <MenuItem value="In Your Workcenter">In Your Workcenter</MenuItem>
                    <MenuItem value="In Previous Workcenter">In Previous Workcenter</MenuItem>
                    <MenuItem value="Not Ready">Not Ready</MenuItem>
                  </Select>
                </FormControl>
              )}

              {/* Checkbox Filter UI */}
              {checkboxColumnIds.includes(colId) && (
                <FormControl size="small" className="filter-select-form-control" style={{ width: '100%' }}>
                  <Select
                    className="filter-select"
                    value={
                      searchTerms[colId] === '' || searchTerms[colId] === undefined
                        ? ''
                        : searchTerms[colId] === true
                          ? 'true'
                          : 'false'
                    }
                    onChange={e => {
                      const val = e.target.value;
                      handleCheckboxFilterChange(
                        colId,
                        val === '' ? '' : val === 'true'
                      );
                    }}
                    displayEmpty
                    renderValue={selected => {
                      if (selected === '') return 'No Filter';
                      if (selected === 'true') return 'Checked';
                      if (selected === 'false') return 'Unchecked';
                      return 'No Filter';
                    }}
                    MenuProps={{ PaperProps: { className: 'filter-select-dropdown-paper' } }}
                    style={{ width: '100%' }}
                  >
                    <MenuItem value="">No Filter</MenuItem>
                    <MenuItem value="true">Checked</MenuItem>
                    <MenuItem value="false">Unchecked</MenuItem>
                  </Select>
                </FormControl>
              )}

              {/* Standard search input for everything else */}
              {!checkboxColumnIds.includes(colId) &&
                !multiSelectColumnIds.includes(colId) &&
                !standardDropDownColumnIds.includes(colId) &&
                !dateColumnIds.includes(colId) &&
                !efficiencyColumnIds.includes(colId) &&
                colId !== "JobOper_ShortChar01" && (
                  <input
                    className='search-input'
                    type="text"
                    value={typeof searchTerms[colId] === 'object' ? searchTerms[colId]?.value || '' : searchTerms[colId] || ''}
                    onChange={e => handleSearchChange(colId, e.target.value)}
                    placeholder=""
                    style={{
                      width: '100%',
                      boxSizing: 'border-box'
                    }}
                  />
                )}
            </div>
          </TableCell>
        );
      })}
    </TableRow>
  );
};
