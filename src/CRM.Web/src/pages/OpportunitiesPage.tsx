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
  ToggleButtonGroup,
  ToggleButton,
  Card,
  CardContent,
  Typography,
  Chip,
  Paper,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import SearchIcon from '@mui/icons-material/Search';
import ViewListIcon from '@mui/icons-material/ViewList';
import ViewKanbanIcon from '@mui/icons-material/ViewKanban';
import { GridColDef, GridPaginationModel, GridSortModel } from '@mui/x-data-grid';
import { getOpportunities, getSalesStages, moveOpportunityStage, deleteOpportunity, exportOpportunities } from '../api/opportunities';
import { getAccounts } from '../api/accounts';
import { Opportunity, SalesStage, OpportunityStatus } from '../types';
import PageHeader from '../components/common/PageHeader';
import DataTable from '../components/common/DataTable';
import ConfirmDialog from '../components/common/ConfirmDialog';
import LoadingSpinner from '../components/common/LoadingSpinner';

const statusColors: Record<OpportunityStatus, 'default' | 'primary' | 'success' | 'error' | 'warning'> = {
  [OpportunityStatus.Open]: 'primary',
  [OpportunityStatus.Won]: 'success',
  [OpportunityStatus.Lost]: 'error',
  [OpportunityStatus.Abandoned]: 'warning',
};

const columns: GridColDef[] = [
  { field: 'name', headerName: 'Opportunity', flex: 1, minWidth: 200 },
  { field: 'accountName', headerName: 'Account', flex: 1, minWidth: 150 },
  { field: 'stageName', headerName: 'Stage', width: 130 },
  {
    field: 'status',
    headerName: 'Status',
    width: 120,
    renderCell: (params) => (
      <Chip
        label={params.value}
        size="small"
        color={statusColors[params.value as OpportunityStatus] ?? 'default'}
      />
    ),
  },
  {
    field: 'amount',
    headerName: 'Amount',
    width: 130,
    valueFormatter: (value: number) => `$${value.toLocaleString()}`,
  },
  {
    field: 'probability',
    headerName: 'Probability',
    width: 100,
    valueFormatter: (value: number) => `${value}%`,
  },
  {
    field: 'expectedCloseDate',
    headerName: 'Close Date',
    width: 120,
    valueFormatter: (value: string) => new Date(value).toLocaleDateString(),
  },
  { field: 'assignedToName', headerName: 'Owner', width: 140 },
];

function KanbanColumn({ stage, opportunities, onCardClick }: {
  stage: SalesStage;
  opportunities: Opportunity[];
  onCardClick: (id: string) => void;
}) {
  const stageOpps = opportunities.filter((o) => o.stageId === stage.id);
  const totalAmount = stageOpps.reduce((sum, o) => sum + o.amount, 0);

  return (
    <Box
      sx={{
        minWidth: 280,
        maxWidth: 320,
        flexShrink: 0,
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
      }}
    >
      <Paper
        sx={{
          p: 1.5,
          mb: 1,
          bgcolor: stage.color ? `${stage.color}15` : 'grey.50',
          borderTop: 3,
          borderColor: stage.color || 'primary.main',
        }}
      >
        <Typography variant="subtitle2" fontWeight={600}>
          {stage.name}
        </Typography>
        <Typography variant="caption" color="text.secondary">
          {stageOpps.length} deals - ${totalAmount.toLocaleString()}
        </Typography>
      </Paper>
      <Box sx={{ flex: 1, overflow: 'auto', display: 'flex', flexDirection: 'column', gap: 1 }}>
        {stageOpps.map((opp) => (
          <Card
            key={opp.id}
            sx={{ cursor: 'pointer', '&:hover': { boxShadow: 3 } }}
            onClick={() => onCardClick(opp.id)}
          >
            <CardContent sx={{ p: 1.5, '&:last-child': { pb: 1.5 } }}>
              <Typography variant="body2" fontWeight={600} noWrap>
                {opp.name}
              </Typography>
              <Typography variant="caption" color="text.secondary" noWrap>
                {opp.accountName}
              </Typography>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 1 }}>
                <Typography variant="body2" fontWeight={500}>
                  ${opp.amount.toLocaleString()}
                </Typography>
                <Chip
                  label={`${opp.probability}%`}
                  size="small"
                  sx={{ height: 20, fontSize: '0.65rem' }}
                />
              </Box>
              <Typography variant="caption" color="text.secondary">
                Close: {new Date(opp.expectedCloseDate).toLocaleDateString()}
              </Typography>
            </CardContent>
          </Card>
        ))}
        {stageOpps.length === 0 && (
          <Typography variant="caption" color="text.disabled" textAlign="center" sx={{ py: 2 }}>
            No deals
          </Typography>
        )}
      </Box>
    </Box>
  );
}

function OpportunitiesPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [viewMode, setViewMode] = useState<'list' | 'kanban'>('list');
  const [paginationModel, setPaginationModel] = useState<GridPaginationModel>({ page: 0, pageSize: 25 });
  const [sortModel, setSortModel] = useState<GridSortModel>([]);
  const [search, setSearch] = useState('');
  const [stageFilter, setStageFilter] = useState<string>('');
  const [accountFilter, setAccountFilter] = useState<string>('');
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const { data: stagesData } = useQuery({
    queryKey: ['salesStages'],
    queryFn: () => getSalesStages(),
    select: (res) => res.data,
  });

  const { data: accountsData } = useQuery({
    queryKey: ['accounts', 'list'],
    queryFn: () => getAccounts({ pageSize: 100 }),
    select: (res) => res.data,
  });

  const queryParams = {
    pageNumber: paginationModel.page + 1,
    pageSize: viewMode === 'kanban' ? 200 : paginationModel.pageSize,
    sortBy: sortModel[0]?.field,
    sortDescending: sortModel[0]?.sort === 'desc',
    search: search || undefined,
    stageId: stageFilter || undefined,
    accountId: accountFilter || undefined,
    status: OpportunityStatus.Open,
  };

  const { data, isLoading } = useQuery({
    queryKey: ['opportunities', queryParams],
    queryFn: () => getOpportunities(queryParams),
    select: (res) => res.data,
  });

  const deleteMutation = useMutation({
    mutationFn: deleteOpportunity,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['opportunities'] });
      setDeleteId(null);
    },
  });

  const handleRowClick = useCallback(
    (id: string) => navigate(`/opportunities/${id}`),
    [navigate],
  );

  const handleExport = useCallback(async () => {
    const res = await exportOpportunities(queryParams);
    const url = window.URL.createObjectURL(new Blob([res.data]));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'opportunities.csv';
    link.click();
    window.URL.revokeObjectURL(url);
  }, [queryParams]);

  const stages: SalesStage[] = stagesData ?? [];
  const activeStages = stages.filter((s) => s.isActive).sort((a, b) => a.sortOrder - b.sortOrder);

  return (
    <Box>
      <PageHeader
        title="Opportunities"
        subtitle="Manage your sales pipeline"
        breadcrumbs={[{ label: 'Dashboard', path: '/dashboard' }, { label: 'Opportunities' }]}
        actions={
          <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
            <ToggleButtonGroup
              value={viewMode}
              exclusive
              onChange={(_, val) => val && setViewMode(val)}
              size="small"
            >
              <ToggleButton value="list"><ViewListIcon fontSize="small" /></ToggleButton>
              <ToggleButton value="kanban"><ViewKanbanIcon fontSize="small" /></ToggleButton>
            </ToggleButtonGroup>
            <Button variant="contained" startIcon={<AddIcon />} onClick={() => navigate('/opportunities/new')}>
              New Opportunity
            </Button>
          </Box>
        }
      />

      <Box sx={{ display: 'flex', gap: 2, mb: 3 }}>
        <TextField
          placeholder="Search opportunities..."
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
        <FormControl size="small" sx={{ minWidth: 160 }}>
          <InputLabel>Stage</InputLabel>
          <Select value={stageFilter} label="Stage" onChange={(e) => setStageFilter(e.target.value)}>
            <MenuItem value="">All Stages</MenuItem>
            {activeStages.map((s) => (
              <MenuItem key={s.id} value={s.id}>{s.name}</MenuItem>
            ))}
          </Select>
        </FormControl>
        <FormControl size="small" sx={{ minWidth: 180 }}>
          <InputLabel>Account</InputLabel>
          <Select value={accountFilter} label="Account" onChange={(e) => setAccountFilter(e.target.value)}>
            <MenuItem value="">All Accounts</MenuItem>
            {(accountsData?.items ?? []).map((a) => (
              <MenuItem key={a.id} value={a.id}>{a.name}</MenuItem>
            ))}
          </Select>
        </FormControl>
      </Box>

      {viewMode === 'list' ? (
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
      ) : (
        <>
          {isLoading ? (
            <LoadingSpinner message="Loading pipeline..." />
          ) : (
            <Box
              sx={{
                display: 'flex',
                gap: 2,
                overflow: 'auto',
                pb: 2,
                minHeight: 500,
              }}
            >
              {activeStages.map((stage) => (
                <KanbanColumn
                  key={stage.id}
                  stage={stage}
                  opportunities={data?.items ?? []}
                  onCardClick={handleRowClick}
                />
              ))}
            </Box>
          )}
        </>
      )}

      <ConfirmDialog
        open={deleteId !== null}
        title="Delete Opportunity"
        message="Are you sure you want to delete this opportunity? This action cannot be undone."
        confirmLabel="Delete"
        confirmColor="error"
        loading={deleteMutation.isPending}
        onConfirm={() => deleteId && deleteMutation.mutate(deleteId)}
        onCancel={() => setDeleteId(null)}
      />
    </Box>
  );
}

export default OpportunitiesPage;
