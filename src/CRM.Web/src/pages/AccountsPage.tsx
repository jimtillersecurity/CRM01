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
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import SearchIcon from '@mui/icons-material/Search';
import { GridColDef, GridPaginationModel, GridSortModel } from '@mui/x-data-grid';
import { getAccounts, deleteAccount, exportAccounts } from '../api/accounts';
import PageHeader from '../components/common/PageHeader';
import DataTable from '../components/common/DataTable';
import ConfirmDialog from '../components/common/ConfirmDialog';

const INDUSTRY_OPTIONS = [
  'Technology',
  'Healthcare',
  'Finance',
  'Manufacturing',
  'Retail',
  'Education',
  'Government',
  'Other',
];

const columns: GridColDef[] = [
  { field: 'name', headerName: 'Account Name', flex: 1, minWidth: 200 },
  { field: 'industry', headerName: 'Industry', width: 140 },
  { field: 'phone', headerName: 'Phone', width: 140 },
  {
    field: 'annualRevenue',
    headerName: 'Annual Revenue',
    width: 150,
    valueFormatter: (value: number | undefined) =>
      value != null ? `$${value.toLocaleString()}` : '-',
  },
  { field: 'contactCount', headerName: 'Contacts', width: 100, type: 'number' },
  { field: 'opportunityCount', headerName: 'Opportunities', width: 120, type: 'number' },
  { field: 'assignedToName', headerName: 'Assigned To', width: 140 },
  {
    field: 'createdAt',
    headerName: 'Created',
    width: 120,
    valueFormatter: (value: string) => new Date(value).toLocaleDateString(),
  },
];

function AccountsPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [paginationModel, setPaginationModel] = useState<GridPaginationModel>({ page: 0, pageSize: 25 });
  const [sortModel, setSortModel] = useState<GridSortModel>([]);
  const [search, setSearch] = useState('');
  const [industryFilter, setIndustryFilter] = useState<string>('');
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const queryParams = {
    pageNumber: paginationModel.page + 1,
    pageSize: paginationModel.pageSize,
    sortBy: sortModel[0]?.field,
    sortDescending: sortModel[0]?.sort === 'desc',
    search: search || undefined,
    industry: industryFilter || undefined,
  };

  const { data, isLoading } = useQuery({
    queryKey: ['accounts', queryParams],
    queryFn: () => getAccounts(queryParams),
    select: (res) => res.data,
  });

  const deleteMutation = useMutation({
    mutationFn: deleteAccount,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['accounts'] });
      setDeleteId(null);
    },
  });

  const handleRowClick = useCallback(
    (id: string) => navigate(`/accounts/${id}`),
    [navigate],
  );

  const handleExport = useCallback(async () => {
    const res = await exportAccounts(queryParams);
    const url = window.URL.createObjectURL(new Blob([res.data]));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'accounts.csv';
    link.click();
    window.URL.revokeObjectURL(url);
  }, [queryParams]);

  return (
    <Box>
      <PageHeader
        title="Accounts"
        subtitle="Manage your accounts"
        breadcrumbs={[{ label: 'Dashboard', path: '/dashboard' }, { label: 'Accounts' }]}
        actions={
          <Button variant="contained" startIcon={<AddIcon />} onClick={() => navigate('/accounts/new')}>
            New Account
          </Button>
        }
      />

      <Box sx={{ display: 'flex', gap: 2, mb: 3 }}>
        <TextField
          placeholder="Search accounts..."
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
        <FormControl size="small" sx={{ minWidth: 180 }}>
          <InputLabel>Industry</InputLabel>
          <Select
            value={industryFilter}
            label="Industry"
            onChange={(e) => setIndustryFilter(e.target.value)}
          >
            <MenuItem value="">All Industries</MenuItem>
            {INDUSTRY_OPTIONS.map((ind) => (
              <MenuItem key={ind} value={ind}>
                {ind}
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
        title="Delete Account"
        message="Are you sure you want to delete this account? This action cannot be undone."
        confirmLabel="Delete"
        confirmColor="error"
        loading={deleteMutation.isPending}
        onConfirm={() => deleteId && deleteMutation.mutate(deleteId)}
        onCancel={() => setDeleteId(null)}
      />
    </Box>
  );
}

export default AccountsPage;
