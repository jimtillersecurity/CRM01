import { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Box,
  Button,
  TextField,
  InputAdornment,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import SearchIcon from '@mui/icons-material/Search';
import { GridColDef, GridPaginationModel, GridSortModel } from '@mui/x-data-grid';
import { getLeads, deleteLead, exportLeads } from '../api/leads';
import { Lead, LeadStatus } from '../types';
import PageHeader from '../components/common/PageHeader';
import DataTable from '../components/common/DataTable';
import ConfirmDialog from '../components/common/ConfirmDialog';

const statusColors: Record<LeadStatus, 'default' | 'primary' | 'success' | 'warning' | 'error'> = {
  [LeadStatus.New]: 'primary',
  [LeadStatus.Contacted]: 'warning',
  [LeadStatus.Qualified]: 'success',
  [LeadStatus.Unqualified]: 'error',
  [LeadStatus.Converted]: 'default',
};

const columns: GridColDef[] = [
  {
    field: 'name',
    headerName: 'Name',
    flex: 1,
    minWidth: 180,
    valueGetter: (_value: unknown, row: Lead) => `${row.firstName} ${row.lastName}`,
  },
  { field: 'email', headerName: 'Email', flex: 1, minWidth: 200 },
  { field: 'company', headerName: 'Company', flex: 1, minWidth: 150 },
  {
    field: 'status',
    headerName: 'Status',
    width: 130,
    renderCell: (params) => (
      <Chip
        label={params.value}
        size="small"
        color={statusColors[params.value as LeadStatus] ?? 'default'}
      />
    ),
  },
  { field: 'source', headerName: 'Source', width: 120 },
  {
    field: 'estimatedValue',
    headerName: 'Est. Value',
    width: 120,
    valueFormatter: (value: number | undefined) =>
      value != null ? `$${value.toLocaleString()}` : '-',
  },
  { field: 'assignedToName', headerName: 'Assigned To', width: 140 },
  {
    field: 'createdAt',
    headerName: 'Created',
    width: 120,
    valueFormatter: (value: string) => new Date(value).toLocaleDateString(),
  },
];

function LeadsPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [paginationModel, setPaginationModel] = useState<GridPaginationModel>({ page: 0, pageSize: 25 });
  const [sortModel, setSortModel] = useState<GridSortModel>([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const queryParams = {
    pageNumber: paginationModel.page + 1,
    pageSize: paginationModel.pageSize,
    sortBy: sortModel[0]?.field,
    sortDescending: sortModel[0]?.sort === 'desc',
    search: search || undefined,
    status: statusFilter || undefined,
  };

  const { data, isLoading } = useQuery({
    queryKey: ['leads', queryParams],
    queryFn: () => getLeads(queryParams),
    select: (res) => res.data,
  });

  const deleteMutation = useMutation({
    mutationFn: deleteLead,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['leads'] });
      setDeleteId(null);
    },
  });

  const handleRowClick = useCallback(
    (id: string) => navigate(`/leads/${id}`),
    [navigate],
  );

  const handleExport = useCallback(async () => {
    const res = await exportLeads(queryParams);
    const url = window.URL.createObjectURL(new Blob([res.data]));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'leads.csv';
    link.click();
    window.URL.revokeObjectURL(url);
  }, [queryParams]);

  return (
    <Box>
      <PageHeader
        title="Leads"
        subtitle="Manage your sales leads"
        breadcrumbs={[{ label: 'Dashboard', path: '/dashboard' }, { label: 'Leads' }]}
        actions={
          <Button variant="contained" startIcon={<AddIcon />} onClick={() => navigate('/leads/new')}>
            New Lead
          </Button>
        }
      />

      <Box sx={{ display: 'flex', gap: 2, mb: 3 }}>
        <TextField
          placeholder="Search leads..."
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
        <FormControl size="small" sx={{ minWidth: 150 }}>
          <InputLabel>Status</InputLabel>
          <Select
            value={statusFilter}
            label="Status"
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <MenuItem value="">All</MenuItem>
            {Object.values(LeadStatus).map((s) => (
              <MenuItem key={s} value={s}>
                {s}
              </MenuItem>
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
        onRowClick={handleRowClick}
        onExport={handleExport}
      />

      <ConfirmDialog
        open={deleteId !== null}
        title="Delete Lead"
        message="Are you sure you want to delete this lead? This action cannot be undone."
        confirmLabel="Delete"
        confirmColor="error"
        loading={deleteMutation.isPending}
        onConfirm={() => deleteId && deleteMutation.mutate(deleteId)}
        onCancel={() => setDeleteId(null)}
      />
    </Box>
  );
}

export default LeadsPage;
