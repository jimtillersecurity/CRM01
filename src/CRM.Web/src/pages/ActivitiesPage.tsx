import { useState, useCallback } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Box,
  TextField,
  InputAdornment,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import { GridColDef, GridPaginationModel, GridSortModel } from '@mui/x-data-grid';
import { getActivities, completeActivity } from '../api/activities';
import { Activity, ActivityType, ActivityStatus } from '../types';
import PageHeader from '../components/common/PageHeader';
import DataTable from '../components/common/DataTable';

const typeColors: Record<ActivityType, 'default' | 'primary' | 'secondary' | 'success' | 'info' | 'warning'> = {
  [ActivityType.Call]: 'primary',
  [ActivityType.Email]: 'info',
  [ActivityType.Meeting]: 'secondary',
  [ActivityType.Task]: 'warning',
  [ActivityType.Note]: 'default',
};

const statusColors: Record<ActivityStatus, 'default' | 'primary' | 'success' | 'warning' | 'error'> = {
  [ActivityStatus.Planned]: 'primary',
  [ActivityStatus.InProgress]: 'warning',
  [ActivityStatus.Completed]: 'success',
  [ActivityStatus.Cancelled]: 'error',
};

const columns: GridColDef[] = [
  { field: 'subject', headerName: 'Subject', flex: 1, minWidth: 200 },
  {
    field: 'type',
    headerName: 'Type',
    width: 120,
    renderCell: (params) => (
      <Chip
        label={params.value}
        size="small"
        color={typeColors[params.value as ActivityType] ?? 'default'}
      />
    ),
  },
  {
    field: 'status',
    headerName: 'Status',
    width: 130,
    renderCell: (params) => (
      <Chip
        label={params.value}
        size="small"
        color={statusColors[params.value as ActivityStatus] ?? 'default'}
      />
    ),
  },
  { field: 'relatedEntityName', headerName: 'Related To', flex: 1, minWidth: 150 },
  { field: 'relatedEntityType', headerName: 'Entity Type', width: 120 },
  { field: 'assignedToName', headerName: 'Assigned To', width: 140 },
  {
    field: 'dueDate',
    headerName: 'Due Date',
    width: 120,
    valueFormatter: (value: string | undefined) =>
      value ? new Date(value).toLocaleDateString() : '-',
  },
  {
    field: 'createdAt',
    headerName: 'Created',
    width: 120,
    valueFormatter: (value: string) => new Date(value).toLocaleDateString(),
  },
];

function ActivitiesPage() {
  const queryClient = useQueryClient();

  const [paginationModel, setPaginationModel] = useState<GridPaginationModel>({ page: 0, pageSize: 25 });
  const [sortModel, setSortModel] = useState<GridSortModel>([]);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('');

  const queryParams = {
    pageNumber: paginationModel.page + 1,
    pageSize: paginationModel.pageSize,
    sortBy: sortModel[0]?.field,
    sortDescending: sortModel[0]?.sort === 'desc',
    search: search || undefined,
    type: typeFilter || undefined,
    status: statusFilter || undefined,
  };

  const { data, isLoading } = useQuery({
    queryKey: ['activities', queryParams],
    queryFn: () => getActivities(queryParams),
    select: (res) => res.data,
  });

  return (
    <Box>
      <PageHeader
        title="Activities"
        subtitle="Track all activities across your CRM"
        breadcrumbs={[{ label: 'Dashboard', path: '/dashboard' }, { label: 'Activities' }]}
      />

      <Box sx={{ display: 'flex', gap: 2, mb: 3 }}>
        <TextField
          placeholder="Search activities..."
          size="small"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          sx={{ minWidth: 280 }}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon fontSize="small" color="action" />
              </InputAdornment>
            ),
          }}
        />
        <FormControl size="small" sx={{ minWidth: 140 }}>
          <InputLabel>Type</InputLabel>
          <Select value={typeFilter} label="Type" onChange={(e) => setTypeFilter(e.target.value)}>
            <MenuItem value="">All Types</MenuItem>
            {Object.values(ActivityType).map((t) => (
              <MenuItem key={t} value={t}>{t}</MenuItem>
            ))}
          </Select>
        </FormControl>
        <FormControl size="small" sx={{ minWidth: 150 }}>
          <InputLabel>Status</InputLabel>
          <Select value={statusFilter} label="Status" onChange={(e) => setStatusFilter(e.target.value)}>
            <MenuItem value="">All Statuses</MenuItem>
            {Object.values(ActivityStatus).map((s) => (
              <MenuItem key={s} value={s}>{s}</MenuItem>
            ))}
          </Select>
        </FormControl>
      </Box>

      <DataTable
        columns={columns}
        rows={(data?.items as unknown as Record<string, unknown>[]) ?? []}
        totalRows={data?.totalCount ?? 0}
        loading={isLoading}
        paginationModel={paginationModel}
        onPaginationModelChange={setPaginationModel}
        sortModel={sortModel}
        onSortModelChange={setSortModel}
      />
    </Box>
  );
}

export default ActivitiesPage;
