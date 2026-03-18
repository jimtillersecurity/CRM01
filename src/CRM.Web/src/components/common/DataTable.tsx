import { useState, useCallback } from 'react';
import {
  DataGrid,
  GridColDef,
  GridPaginationModel,
  GridSortModel,
  GridRowSelectionModel,
  GridToolbarContainer,
  GridToolbarColumnsButton,
  GridToolbarFilterButton,
  GridToolbarDensitySelector,
} from '@mui/x-data-grid';
import { Box } from '@mui/material';
import ExportButton from './ExportButton';

interface DataTableProps {
  columns: GridColDef[];
  rows: Record<string, unknown>[];
  totalRows: number;
  loading?: boolean;
  paginationModel: GridPaginationModel;
  onPaginationModelChange: (model: GridPaginationModel) => void;
  sortModel?: GridSortModel;
  onSortModelChange?: (model: GridSortModel) => void;
  onRowSelectionChange?: (ids: GridRowSelectionModel) => void;
  checkboxSelection?: boolean;
  onRowClick?: (id: string) => void;
  onExport?: () => void;
  getRowId?: (row: Record<string, unknown>) => string;
}

function CustomToolbar({ onExport }: { onExport?: () => void }) {
  return (
    <GridToolbarContainer sx={{ p: 1 }}>
      <GridToolbarColumnsButton />
      <GridToolbarFilterButton />
      <GridToolbarDensitySelector />
      {onExport && <ExportButton onClick={onExport} />}
    </GridToolbarContainer>
  );
}

function DataTable({
  columns,
  rows,
  totalRows,
  loading = false,
  paginationModel,
  onPaginationModelChange,
  sortModel,
  onSortModelChange,
  onRowSelectionChange,
  checkboxSelection = false,
  onRowClick,
  onExport,
  getRowId,
}: DataTableProps) {
  const [selectionModel, setSelectionModel] = useState<GridRowSelectionModel>([]);

  const handleSelectionChange = useCallback(
    (newSelection: GridRowSelectionModel) => {
      setSelectionModel(newSelection);
      onRowSelectionChange?.(newSelection);
    },
    [onRowSelectionChange],
  );

  return (
    <Box sx={{ width: '100%' }}>
      <DataGrid
        rows={rows}
        columns={columns}
        rowCount={totalRows}
        loading={loading}
        pageSizeOptions={[10, 25, 50, 100]}
        paginationModel={paginationModel}
        onPaginationModelChange={onPaginationModelChange}
        paginationMode="server"
        sortingMode="server"
        sortModel={sortModel}
        onSortModelChange={onSortModelChange}
        checkboxSelection={checkboxSelection}
        rowSelectionModel={selectionModel}
        onRowSelectionModelChange={handleSelectionChange}
        onRowClick={(params) => onRowClick?.(String(params.id))}
        getRowId={getRowId ? (row) => getRowId(row as Record<string, unknown>) : undefined}
        slots={{
          toolbar: () => <CustomToolbar onExport={onExport} />,
        }}
        disableRowSelectionOnClick
        autoHeight
        sx={{
          border: 1,
          borderColor: 'divider',
          borderRadius: 2,
          '& .MuiDataGrid-cell:focus': { outline: 'none' },
          '& .MuiDataGrid-row:hover': { cursor: onRowClick ? 'pointer' : 'default' },
        }}
      />
    </Box>
  );
}

export default DataTable;
