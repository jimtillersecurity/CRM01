import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Box,
  Card,
  CardContent,
  Grid,
  Typography,
  TextField,
  Button,
  Divider,
  Tab,
  Tabs,
  List,
  ListItem,
  ListItemText,
  ListItemSecondaryAction,
  IconButton,
  Chip,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Alert,
} from '@mui/material';
import SaveIcon from '@mui/icons-material/Save';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import { GridColDef, GridPaginationModel, GridSortModel } from '@mui/x-data-grid';
import {
  getUsers,
  getSystemSettings,
  updateSystemSetting,
  getSalesStages,
  getAuditLogs,
} from '../api/admin';
import { User, SystemSetting, SalesStage, AuditLogEntry, UserRole } from '../types';
import PageHeader from '../components/common/PageHeader';
import DataTable from '../components/common/DataTable';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { useAuthStore } from '../stores/authStore';

const roleColors: Record<UserRole, 'default' | 'primary' | 'secondary' | 'success' | 'warning'> = {
  [UserRole.Admin]: 'secondary',
  [UserRole.Manager]: 'primary',
  [UserRole.SalesRep]: 'success',
  [UserRole.ReadOnly]: 'default',
};

const userColumns: GridColDef[] = [
  { field: 'displayName', headerName: 'Name', flex: 1, minWidth: 180 },
  { field: 'email', headerName: 'Email', flex: 1, minWidth: 200 },
  {
    field: 'role',
    headerName: 'Role',
    width: 130,
    renderCell: (params) => (
      <Chip label={params.value} size="small" color={roleColors[params.value as UserRole] ?? 'default'} />
    ),
  },
  { field: 'teamName', headerName: 'Team', width: 140 },
  {
    field: 'isActive',
    headerName: 'Status',
    width: 100,
    renderCell: (params) => (
      <Chip label={params.value ? 'Active' : 'Inactive'} size="small" color={params.value ? 'success' : 'default'} />
    ),
  },
  {
    field: 'lastLoginAt',
    headerName: 'Last Login',
    width: 150,
    valueFormatter: (value: string | undefined) =>
      value ? new Date(value).toLocaleString() : 'Never',
  },
];

const auditColumns: GridColDef[] = [
  {
    field: 'performedAt',
    headerName: 'Date',
    width: 170,
    valueFormatter: (value: string) => new Date(value).toLocaleString(),
  },
  { field: 'performedByName', headerName: 'User', width: 150 },
  { field: 'action', headerName: 'Action', width: 120 },
  { field: 'entityType', headerName: 'Entity Type', width: 120 },
  { field: 'entityName', headerName: 'Entity', flex: 1, minWidth: 180 },
];

function AdminPage() {
  const queryClient = useQueryClient();
  const isAdmin = useAuthStore((s) => s.isAdmin);
  const [tabValue, setTabValue] = useState(0);

  // Users tab state
  const [userPagination, setUserPagination] = useState<GridPaginationModel>({ page: 0, pageSize: 25 });
  const [userSort, setUserSort] = useState<GridSortModel>([]);

  // Audit log tab state
  const [auditPagination, setAuditPagination] = useState<GridPaginationModel>({ page: 0, pageSize: 25 });
  const [auditSort, setAuditSort] = useState<GridSortModel>([]);

  // Settings state
  const [editingKey, setEditingKey] = useState<string | null>(null);
  const [editValue, setEditValue] = useState('');

  const { data: usersData, isLoading: usersLoading } = useQuery({
    queryKey: ['admin', 'users', { pageNumber: userPagination.page + 1, pageSize: userPagination.pageSize }],
    queryFn: () => getUsers({ pageNumber: userPagination.page + 1, pageSize: userPagination.pageSize }),
    select: (res) => res.data,
  });

  const { data: settingsData, isLoading: settingsLoading } = useQuery({
    queryKey: ['admin', 'settings'],
    queryFn: () => getSystemSettings(),
    select: (res) => res.data,
  });

  const { data: stagesData, isLoading: stagesLoading } = useQuery({
    queryKey: ['admin', 'salesStages'],
    queryFn: () => getSalesStages(),
    select: (res) => res.data,
  });

  const { data: auditData, isLoading: auditLoading } = useQuery({
    queryKey: ['admin', 'auditLogs', { pageNumber: auditPagination.page + 1, pageSize: auditPagination.pageSize }],
    queryFn: () => getAuditLogs({ pageNumber: auditPagination.page + 1, pageSize: auditPagination.pageSize }),
    select: (res) => res.data,
  });

  const updateSettingMutation = useMutation({
    mutationFn: ({ key, value }: { key: string; value: string }) => updateSystemSetting(key, value),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'settings'] });
      setEditingKey(null);
    },
  });

  const handleSaveSetting = (key: string) => {
    updateSettingMutation.mutate({ key, value: editValue });
  };

  if (!isAdmin()) {
    return (
      <Box>
        <PageHeader title="Settings" />
        <Alert severity="error">You do not have permission to access this page.</Alert>
      </Box>
    );
  }

  const settings: SystemSetting[] = settingsData ?? [];
  const stages: SalesStage[] = stagesData ?? [];

  // Group settings by category
  const settingsByCategory = settings.reduce<Record<string, SystemSetting[]>>((acc, s) => {
    if (!acc[s.category]) acc[s.category] = [];
    acc[s.category].push(s);
    return acc;
  }, {});

  return (
    <Box>
      <PageHeader
        title="Settings"
        subtitle="System configuration and administration"
        breadcrumbs={[{ label: 'Dashboard', path: '/dashboard' }, { label: 'Settings' }]}
      />

      <Card>
        <CardContent>
          <Tabs value={tabValue} onChange={(_, v) => setTabValue(v)} sx={{ mb: 3 }}>
            <Tab label="Users" />
            <Tab label="Sales Stages" />
            <Tab label="System Settings" />
            <Tab label="Audit Log" />
          </Tabs>

          {/* Users Tab */}
          {tabValue === 0 && (
            <DataTable
              columns={userColumns}
              rows={(usersData?.items as unknown as Record<string, unknown>[]) ?? []}
              totalRows={usersData?.totalCount ?? 0}
              loading={usersLoading}
              paginationModel={userPagination}
              onPaginationModelChange={setUserPagination}
              sortModel={userSort}
              onSortModelChange={setUserSort}
            />
          )}

          {/* Sales Stages Tab */}
          {tabValue === 1 && (
            <>
              {stagesLoading ? (
                <LoadingSpinner message="Loading sales stages..." />
              ) : (
                <TableContainer component={Paper} variant="outlined">
                  <Table size="small">
                    <TableHead>
                      <TableRow>
                        <TableCell>Order</TableCell>
                        <TableCell>Name</TableCell>
                        <TableCell>Probability</TableCell>
                        <TableCell>Forecast Category</TableCell>
                        <TableCell>Status</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {stages
                        .sort((a, b) => a.sortOrder - b.sortOrder)
                        .map((stage) => (
                          <TableRow key={stage.id}>
                            <TableCell>{stage.sortOrder}</TableCell>
                            <TableCell>
                              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                {stage.color && (
                                  <Box sx={{ width: 12, height: 12, borderRadius: '50%', bgcolor: stage.color }} />
                                )}
                                {stage.name}
                              </Box>
                            </TableCell>
                            <TableCell>{stage.probability}%</TableCell>
                            <TableCell>{stage.forecastCategory}</TableCell>
                            <TableCell>
                              <Chip
                                label={stage.isActive ? 'Active' : 'Inactive'}
                                size="small"
                                color={stage.isActive ? 'success' : 'default'}
                              />
                            </TableCell>
                          </TableRow>
                        ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              )}
            </>
          )}

          {/* System Settings Tab */}
          {tabValue === 2 && (
            <>
              {settingsLoading ? (
                <LoadingSpinner message="Loading settings..." />
              ) : (
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                  {Object.entries(settingsByCategory).map(([category, categorySettings]) => (
                    <Box key={category}>
                      <Typography variant="subtitle1" fontWeight={600} gutterBottom>
                        {category}
                      </Typography>
                      <Divider sx={{ mb: 1 }} />
                      <List dense disablePadding>
                        {categorySettings.map((setting) => (
                          <ListItem key={setting.key} disableGutters sx={{ py: 1 }}>
                            <ListItemText
                              primary={setting.key}
                              secondary={setting.description}
                              primaryTypographyProps={{ variant: 'body2', fontWeight: 500 }}
                              secondaryTypographyProps={{ variant: 'caption' }}
                            />
                            {editingKey === setting.key ? (
                              <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
                                <TextField
                                  size="small"
                                  value={editValue}
                                  onChange={(e) => setEditValue(e.target.value)}
                                  sx={{ minWidth: 200 }}
                                />
                                <Button
                                  size="small"
                                  variant="contained"
                                  startIcon={<SaveIcon />}
                                  onClick={() => handleSaveSetting(setting.key)}
                                  disabled={updateSettingMutation.isPending}
                                >
                                  Save
                                </Button>
                                <Button size="small" onClick={() => setEditingKey(null)}>
                                  Cancel
                                </Button>
                              </Box>
                            ) : (
                              <ListItemSecondaryAction>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                  <Typography variant="body2" color="text.secondary">
                                    {setting.value}
                                  </Typography>
                                  {setting.isEditable && (
                                    <IconButton
                                      size="small"
                                      onClick={() => {
                                        setEditingKey(setting.key);
                                        setEditValue(setting.value);
                                      }}
                                    >
                                      <EditIcon fontSize="small" />
                                    </IconButton>
                                  )}
                                </Box>
                              </ListItemSecondaryAction>
                            )}
                          </ListItem>
                        ))}
                      </List>
                    </Box>
                  ))}
                </Box>
              )}
            </>
          )}

          {/* Audit Log Tab */}
          {tabValue === 3 && (
            <DataTable
              columns={auditColumns}
              rows={(auditData?.items as unknown as Record<string, unknown>[]) ?? []}
              totalRows={auditData?.totalCount ?? 0}
              loading={auditLoading}
              paginationModel={auditPagination}
              onPaginationModelChange={setAuditPagination}
              sortModel={auditSort}
              onSortModelChange={setAuditSort}
            />
          )}
        </CardContent>
      </Card>
    </Box>
  );
}

export default AdminPage;
