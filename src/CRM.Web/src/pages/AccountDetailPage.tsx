import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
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
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Chip,
  Alert,
  Tab,
  Tabs,
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import SaveIcon from '@mui/icons-material/Save';
import CancelIcon from '@mui/icons-material/Cancel';
import DeleteIcon from '@mui/icons-material/Delete';
import PersonIcon from '@mui/icons-material/Person';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import PhoneIcon from '@mui/icons-material/Phone';
import EmailIcon from '@mui/icons-material/Email';
import MeetingRoomIcon from '@mui/icons-material/MeetingRoom';
import TaskIcon from '@mui/icons-material/Task';
import NoteIcon from '@mui/icons-material/Note';
import { getAccount, updateAccount, deleteAccount } from '../api/accounts';
import { getContactsByAccount } from '../api/contacts';
import { getOpportunitiesByAccount } from '../api/opportunities';
import { getActivitiesByEntity } from '../api/activities';
import {
  UpdateAccount,
  Contact,
  Opportunity,
  Activity,
  ActivityType,
  EntityType,
  OpportunityStatus,
} from '../types';
import PageHeader from '../components/common/PageHeader';
import LoadingSpinner from '../components/common/LoadingSpinner';
import ConfirmDialog from '../components/common/ConfirmDialog';

const activityIcons: Record<ActivityType, React.ReactNode> = {
  [ActivityType.Call]: <PhoneIcon fontSize="small" />,
  [ActivityType.Email]: <EmailIcon fontSize="small" />,
  [ActivityType.Meeting]: <MeetingRoomIcon fontSize="small" />,
  [ActivityType.Task]: <TaskIcon fontSize="small" />,
  [ActivityType.Note]: <NoteIcon fontSize="small" />,
};

const opportunityStatusColors: Record<OpportunityStatus, 'default' | 'primary' | 'success' | 'error' | 'warning'> = {
  [OpportunityStatus.Open]: 'primary',
  [OpportunityStatus.Won]: 'success',
  [OpportunityStatus.Lost]: 'error',
  [OpportunityStatus.Abandoned]: 'warning',
};

function AccountDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState<UpdateAccount>({});
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [tabValue, setTabValue] = useState(0);

  const { data: account, isLoading } = useQuery({
    queryKey: ['accounts', id],
    queryFn: () => getAccount(id!),
    select: (res) => res.data,
    enabled: !!id,
  });

  const { data: contactsData } = useQuery({
    queryKey: ['contacts', 'account', id],
    queryFn: () => getContactsByAccount(id!),
    select: (res) => res.data,
    enabled: !!id,
  });

  const { data: opportunitiesData } = useQuery({
    queryKey: ['opportunities', 'account', id],
    queryFn: () => getOpportunitiesByAccount(id!),
    select: (res) => res.data,
    enabled: !!id,
  });

  const { data: activitiesData } = useQuery({
    queryKey: ['activities', 'account', id],
    queryFn: () => getActivitiesByEntity(EntityType.Account, id!),
    select: (res) => res.data,
    enabled: !!id,
  });

  const updateMutation = useMutation({
    mutationFn: (data: UpdateAccount) => updateAccount(id!, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['accounts', id] });
      setEditing(false);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: () => deleteAccount(id!),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['accounts'] });
      navigate('/accounts');
    },
  });

  const startEditing = () => {
    if (!account) return;
    setForm({
      name: account.name,
      industry: account.industry,
      website: account.website,
      phone: account.phone,
      annualRevenue: account.annualRevenue,
      numberOfEmployees: account.numberOfEmployees,
      description: account.description,
    });
    setEditing(true);
  };

  const handleSave = () => {
    updateMutation.mutate(form);
  };

  if (isLoading) {
    return <LoadingSpinner fullPage message="Loading account..." />;
  }

  if (!account) {
    return (
      <Box>
        <PageHeader title="Account Not Found" breadcrumbs={[{ label: 'Accounts', path: '/accounts' }, { label: 'Not Found' }]} />
        <Alert severity="error">The requested account could not be found.</Alert>
      </Box>
    );
  }

  const contacts: Contact[] = contactsData?.items ?? [];
  const opportunities: Opportunity[] = opportunitiesData?.items ?? [];
  const activities: Activity[] = activitiesData?.items ?? [];

  return (
    <Box>
      <PageHeader
        title={account.name}
        subtitle={account.industry ? `${account.industry}` : undefined}
        breadcrumbs={[
          { label: 'Dashboard', path: '/dashboard' },
          { label: 'Accounts', path: '/accounts' },
          { label: account.name },
        ]}
        actions={
          <Box sx={{ display: 'flex', gap: 1 }}>
            {!editing && (
              <>
                <Button variant="outlined" startIcon={<EditIcon />} onClick={startEditing}>
                  Edit
                </Button>
                <Button variant="outlined" color="error" startIcon={<DeleteIcon />} onClick={() => setDeleteOpen(true)}>
                  Delete
                </Button>
              </>
            )}
            {editing && (
              <>
                <Button variant="contained" startIcon={<SaveIcon />} onClick={handleSave} disabled={updateMutation.isPending}>
                  Save
                </Button>
                <Button variant="outlined" startIcon={<CancelIcon />} onClick={() => setEditing(false)}>
                  Cancel
                </Button>
              </>
            )}
          </Box>
        }
      />

      <Grid container spacing={3}>
        <Grid item xs={12} md={8}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Account Information
              </Typography>
              <Divider sx={{ mb: 2 }} />
              <Grid container spacing={2}>
                <Grid item xs={12} sm={6}>
                  {editing ? (
                    <TextField label="Account Name" fullWidth size="small" value={form.name ?? ''} onChange={(e) => setForm({ ...form, name: e.target.value })} />
                  ) : (
                    <Box><Typography variant="caption" color="text.secondary">Account Name</Typography><Typography>{account.name}</Typography></Box>
                  )}
                </Grid>
                <Grid item xs={12} sm={6}>
                  {editing ? (
                    <TextField label="Industry" fullWidth size="small" value={form.industry ?? ''} onChange={(e) => setForm({ ...form, industry: e.target.value })} />
                  ) : (
                    <Box><Typography variant="caption" color="text.secondary">Industry</Typography><Typography>{account.industry || '-'}</Typography></Box>
                  )}
                </Grid>
                <Grid item xs={12} sm={6}>
                  {editing ? (
                    <TextField label="Website" fullWidth size="small" value={form.website ?? ''} onChange={(e) => setForm({ ...form, website: e.target.value })} />
                  ) : (
                    <Box><Typography variant="caption" color="text.secondary">Website</Typography><Typography>{account.website || '-'}</Typography></Box>
                  )}
                </Grid>
                <Grid item xs={12} sm={6}>
                  {editing ? (
                    <TextField label="Phone" fullWidth size="small" value={form.phone ?? ''} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
                  ) : (
                    <Box><Typography variant="caption" color="text.secondary">Phone</Typography><Typography>{account.phone || '-'}</Typography></Box>
                  )}
                </Grid>
                <Grid item xs={12} sm={6}>
                  {editing ? (
                    <TextField label="Annual Revenue" fullWidth size="small" type="number" value={form.annualRevenue ?? ''} onChange={(e) => setForm({ ...form, annualRevenue: e.target.value ? Number(e.target.value) : undefined })} />
                  ) : (
                    <Box><Typography variant="caption" color="text.secondary">Annual Revenue</Typography><Typography>{account.annualRevenue != null ? `$${account.annualRevenue.toLocaleString()}` : '-'}</Typography></Box>
                  )}
                </Grid>
                <Grid item xs={12} sm={6}>
                  {editing ? (
                    <TextField label="Number of Employees" fullWidth size="small" type="number" value={form.numberOfEmployees ?? ''} onChange={(e) => setForm({ ...form, numberOfEmployees: e.target.value ? Number(e.target.value) : undefined })} />
                  ) : (
                    <Box><Typography variant="caption" color="text.secondary">Employees</Typography><Typography>{account.numberOfEmployees?.toLocaleString() || '-'}</Typography></Box>
                  )}
                </Grid>
                <Grid item xs={12}>
                  {editing ? (
                    <TextField label="Description" fullWidth size="small" multiline rows={3} value={form.description ?? ''} onChange={(e) => setForm({ ...form, description: e.target.value })} />
                  ) : (
                    <Box><Typography variant="caption" color="text.secondary">Description</Typography><Typography>{account.description || '-'}</Typography></Box>
                  )}
                </Grid>
              </Grid>
            </CardContent>
          </Card>

          {/* Tabs for Contacts, Opportunities, Activities */}
          <Card sx={{ mt: 3 }}>
            <CardContent>
              <Tabs value={tabValue} onChange={(_, v) => setTabValue(v)} sx={{ mb: 2 }}>
                <Tab label={`Contacts (${contacts.length})`} />
                <Tab label={`Opportunities (${opportunities.length})`} />
                <Tab label={`Activities (${activities.length})`} />
              </Tabs>

              {tabValue === 0 && (
                <>
                  {contacts.length === 0 ? (
                    <Typography variant="body2" color="text.secondary" sx={{ py: 2 }}>No contacts for this account</Typography>
                  ) : (
                    <List dense disablePadding>
                      {contacts.map((c) => (
                        <ListItem key={c.id} disableGutters sx={{ cursor: 'pointer' }} onClick={() => navigate(`/contacts/${c.id}`)}>
                          <ListItemIcon sx={{ minWidth: 36 }}><PersonIcon fontSize="small" /></ListItemIcon>
                          <ListItemText
                            primary={`${c.firstName} ${c.lastName}`}
                            secondary={c.title ? `${c.title}${c.department ? ` - ${c.department}` : ''}` : c.email}
                            primaryTypographyProps={{ variant: 'body2' }}
                            secondaryTypographyProps={{ variant: 'caption' }}
                          />
                        </ListItem>
                      ))}
                    </List>
                  )}
                </>
              )}

              {tabValue === 1 && (
                <>
                  {opportunities.length === 0 ? (
                    <Typography variant="body2" color="text.secondary" sx={{ py: 2 }}>No opportunities for this account</Typography>
                  ) : (
                    <List dense disablePadding>
                      {opportunities.map((opp) => (
                        <ListItem key={opp.id} disableGutters sx={{ cursor: 'pointer' }} onClick={() => navigate(`/opportunities/${opp.id}`)}>
                          <ListItemIcon sx={{ minWidth: 36 }}><TrendingUpIcon fontSize="small" /></ListItemIcon>
                          <ListItemText
                            primary={opp.name}
                            secondary={`${opp.stageName} - $${opp.amount.toLocaleString()}`}
                            primaryTypographyProps={{ variant: 'body2' }}
                            secondaryTypographyProps={{ variant: 'caption' }}
                          />
                          <Chip label={opp.status} size="small" color={opportunityStatusColors[opp.status]} sx={{ height: 20, fontSize: '0.65rem' }} />
                        </ListItem>
                      ))}
                    </List>
                  )}
                </>
              )}

              {tabValue === 2 && (
                <>
                  {activities.length === 0 ? (
                    <Typography variant="body2" color="text.secondary" sx={{ py: 2 }}>No activities for this account</Typography>
                  ) : (
                    <List dense disablePadding>
                      {activities.map((activity) => (
                        <ListItem key={activity.id} disableGutters>
                          <ListItemIcon sx={{ minWidth: 36 }}>{activityIcons[activity.type]}</ListItemIcon>
                          <ListItemText
                            primary={activity.subject}
                            secondary={`${activity.createdByName} - ${new Date(activity.createdAt).toLocaleDateString()}`}
                            primaryTypographyProps={{ variant: 'body2' }}
                            secondaryTypographyProps={{ variant: 'caption' }}
                          />
                          <Chip
                            label={activity.status}
                            size="small"
                            color={activity.status === 'Completed' ? 'success' : 'default'}
                            sx={{ height: 20, fontSize: '0.65rem' }}
                          />
                        </ListItem>
                      ))}
                    </List>
                  )}
                </>
              )}
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Details
              </Typography>
              <Divider sx={{ mb: 1 }} />
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                <Box>
                  <Typography variant="caption" color="text.secondary">Assigned To</Typography>
                  <Typography variant="body2">{account.assignedToName || 'Unassigned'}</Typography>
                </Box>
                {account.parentAccountName && (
                  <Box>
                    <Typography variant="caption" color="text.secondary">Parent Account</Typography>
                    <Typography variant="body2">
                      <Button size="small" sx={{ p: 0, minWidth: 0, textTransform: 'none' }} onClick={() => navigate(`/accounts/${account.parentAccountId}`)}>
                        {account.parentAccountName}
                      </Button>
                    </Typography>
                  </Box>
                )}
                <Box>
                  <Typography variant="caption" color="text.secondary">Created</Typography>
                  <Typography variant="body2">{new Date(account.createdAt).toLocaleString()}</Typography>
                </Box>
                <Box>
                  <Typography variant="caption" color="text.secondary">Updated</Typography>
                  <Typography variant="body2">{new Date(account.updatedAt).toLocaleString()}</Typography>
                </Box>
                {account.tags.length > 0 && (
                  <Box>
                    <Typography variant="caption" color="text.secondary">Tags</Typography>
                    <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap', mt: 0.5 }}>
                      {account.tags.map((tag) => (
                        <Chip key={tag.id} label={tag.name} size="small" sx={{ height: 20 }} />
                      ))}
                    </Box>
                  </Box>
                )}
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <ConfirmDialog
        open={deleteOpen}
        title="Delete Account"
        message="Are you sure you want to delete this account? All related contacts and opportunities will also be affected."
        confirmLabel="Delete"
        confirmColor="error"
        loading={deleteMutation.isPending}
        onConfirm={() => deleteMutation.mutate()}
        onCancel={() => setDeleteOpen(false)}
      />
    </Box>
  );
}

export default AccountDetailPage;
