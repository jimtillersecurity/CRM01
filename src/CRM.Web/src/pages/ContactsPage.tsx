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
import { getContacts, deleteContact, exportContacts } from '../api/contacts';
import { getAccounts } from '../api/accounts';
import { Contact } from '../types';
import PageHeader from '../components/common/PageHeader';
import DataTable from '../components/common/DataTable';
import ConfirmDialog from '../components/common/ConfirmDialog';

const columns: GridColDef[] = [
  {
    field: 'name',
    headerName: 'Name',
    flex: 1,
    minWidth: 180,
    valueGetter: (_value: unknown, row: Contact) => `${row.firstName} ${row.lastName}`,
  },
  { field: 'email', headerName: 'Email', flex: 1, minWidth: 200 },
  { field: 'phone', headerName: 'Phone', width: 140 },
  { field: 'title', headerName: 'Title', width: 150 },
  { field: 'accountName', headerName: 'Account', flex: 1, minWidth: 150 },
  { field: 'assignedToName', headerName: 'Assigned To', width: 140 },
  {
    field: 'createdAt',
    headerName: 'Created',
    width: 120,
    valueFormatter: (value: string) => new Date(value).toLocaleDateString(),
  },
];

function ContactsPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [paginationModel, setPaginationModel] = useState<GridPaginationModel>({ page: 0, pageSize: 25 });
  const [sortModel, setSortModel] = useState<GridSortModel>([]);
  const [search, setSearch] = useState('');
  const [accountFilter, setAccountFilter] = useState<string>('');
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const { data: accountsData } = useQuery({
    queryKey: ['accounts', 'list'],
    queryFn: () => getAccounts({ pageSize: 100 }),
    select: (res) => res.data,
  });

  const queryParams = {
    pageNumber: paginationModel.page + 1,
    pageSize: paginationModel.pageSize,
    sortBy: sortModel[0]?.field,
    sortDescending: sortModel[0]?.sort === 'desc',
    search: search || undefined,
    accountId: accountFilter || undefined,
  };

  const { data, isLoading } = useQuery({
    queryKey: ['contacts', queryParams],
    queryFn: () => getContacts(queryParams),
    select: (res) => res.data,
  });

  const deleteMutation = useMutation({
    mutationFn: deleteContact,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['contacts'] });
      setDeleteId(null);
    },
  });

  const handleRowClick = useCallback(
    (id: string) => navigate(`/contacts/${id}`),
    [navigate],
  );

  const handleExport = useCallback(async () => {
    const res = await exportContacts(queryParams);
    const url = window.URL.createObjectURL(new Blob([res.data]));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'contacts.csv';
    link.click();
    window.URL.revokeObjectURL(url);
  }, [queryParams]);

  return (
    <Box>
      <PageHeader
        title="Contacts"
        subtitle="Manage your contacts"
        breadcrumbs={[{ label: 'Dashboard', path: '/dashboard' }, { label: 'Contacts' }]}
        actions={
          <Button variant="contained" startIcon={<AddIcon />} onClick={() => navigate('/contacts/new')}>
            New Contact
          </Button>
        }
      />

      <Box sx={{ display: 'flex', gap: 2, mb: 3 }}>
        <TextField
          placeholder="Search contacts..."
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
        <FormControl size="small" sx={{ minWidth: 200 }}>
          <InputLabel>Account</InputLabel>
          <Select
            value={accountFilter}
            label="Account"
            onChange={(e) => setAccountFilter(e.target.value)}
          >
            <MenuItem value="">All Accounts</MenuItem>
            {(accountsData?.items ?? []).map((a) => (
              <MenuItem key={a.id} value={a.id}>
                {a.name}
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
        title="Delete Contact"
        message="Are you sure you want to delete this contact? This action cannot be undone."
        confirmLabel="Delete"
        confirmColor="error"
        loading={deleteMutation.isPending}
        onConfirm={() => deleteId && deleteMutation.mutate(deleteId)}
        onCancel={() => setDeleteId(null)}
      />
    </Box>
  );
}

export default ContactsPage;
