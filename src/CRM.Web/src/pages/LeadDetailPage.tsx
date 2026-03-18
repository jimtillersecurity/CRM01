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
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
  Divider,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Alert,
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import SaveIcon from '@mui/icons-material/Save';
import CancelIcon from '@mui/icons-material/Cancel';
import SwapHorizIcon from '@mui/icons-material/SwapHoriz';
import DeleteIcon from '@mui/icons-material/Delete';
import PhoneIcon from '@mui/icons-material/Phone';
import EmailIcon from '@mui/icons-material/Email';
import MeetingRoomIcon from '@mui/icons-material/MeetingRoom';
import TaskIcon from '@mui/icons-material/Task';
import NoteIcon from '@mui/icons-material/Note';
import { getLead, updateLead, convertLead, deleteLead } from '../api/leads';
import { getActivitiesByEntity } from '../api/activities';
import {
  Lead,
  UpdateLead,
  ConvertLeadRequest,
  Activity,
  ActivityType,
  LeadStatus,
  LeadSource,
  EntityType,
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

const statusColors: Record<LeadStatus, 'default' | 'primary' | 'success' | 'warning' | 'error'> = {
  [LeadStatus.New]: 'primary',
  [LeadStatus.Contacted]: 'warning',
  [LeadStatus.Qualified]: 'success',
  [LeadStatus.Unqualified]: 'error',
  [LeadStatus.Converted]: 'default',
};

function LeadDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState<UpdateLead>({});
  const [convertOpen, setConvertOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [convertForm, setConvertForm] = useState<Partial<ConvertLeadRequest>>({
    createAccount: true,
    createOpportunity: true,
  });

  const { data: lead, isLoading } = useQuery({
    queryKey: ['leads', id],
    queryFn: () => getLead(id!),
    select: (res) => res.data,
    enabled: !!id,
  });

  const { data: activitiesData } = useQuery({
    queryKey: ['activities', 'lead', id],
    queryFn: () => getActivitiesByEntity(EntityType.Lead, id!),
    select: (res) => res.data,
    enabled: !!id,
  });

  const updateMutation = useMutation({
    mutationFn: (data: UpdateLead) => updateLead(id!, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['leads', id] });
      setEditing(false);
    },
  });

  const convertMutation = useMutation({
    mutationFn: (data: ConvertLeadRequest) => convertLead(data),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['leads'] });
      setConvertOpen(false);
      if (res.data.opportunity) {
        navigate(`/opportunities/${res.data.opportunity.id}`);
      } else {
        navigate(`/contacts/${res.data.contact.id}`);
      }
    },
  });

  const deleteMutation = useMutation({
    mutationFn: () => deleteLead(id!),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['leads'] });
      navigate('/leads');
    },
  });

  const startEditing = () => {
    if (!lead) return;
    setForm({
      firstName: lead.firstName,
      lastName: lead.lastName,
      email: lead.email,
      phone: lead.phone,
      company: lead.company,
      title: lead.title,
      status: lead.status,
      source: lead.source,
      estimatedValue: lead.estimatedValue,
      notes: lead.notes,
    });
    setEditing(true);
  };

  const handleSave = () => {
    updateMutation.mutate(form);
  };

  const handleConvert = () => {
    if (!id) return;
    convertMutation.mutate({
      leadId: id,
      createAccount: convertForm.createAccount ?? true,
      accountName: convertForm.accountName,
      createOpportunity: convertForm.createOpportunity ?? true,
      opportunityName: convertForm.opportunityName,
      estimatedValue: convertForm.estimatedValue,
    } as ConvertLeadRequest);
  };

  if (isLoading) {
    return <LoadingSpinner fullPage message="Loading lead..." />;
  }

  if (!lead) {
    return (
      <Box>
        <PageHeader title="Lead Not Found" breadcrumbs={[{ label: 'Leads', path: '/leads' }, { label: 'Not Found' }]} />
        <Alert severity="error">The requested lead could not be found.</Alert>
      </Box>
    );
  }

  const activities: Activity[] = activitiesData?.items ?? [];

  return (
    <Box>
      <PageHeader
        title={`${lead.firstName} ${lead.lastName}`}
        subtitle={lead.company ? `${lead.title ?? ''} at ${lead.company}` : lead.title}
        breadcrumbs={[
          { label: 'Dashboard', path: '/dashboard' },
          { label: 'Leads', path: '/leads' },
          { label: `${lead.firstName} ${lead.lastName}` },
        ]}
        actions={
          <Box sx={{ display: 'flex', gap: 1 }}>
            {!editing && lead.status !== LeadStatus.Converted && (
              <>
                <Button variant="outlined" startIcon={<EditIcon />} onClick={startEditing}>
                  Edit
                </Button>
                <Button variant="contained" startIcon={<SwapHorizIcon />} onClick={() => setConvertOpen(true)}>
                  Convert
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

      {lead.status === LeadStatus.Converted && (
        <Alert severity="info" sx={{ mb: 3 }}>
          This lead has been converted.
          {lead.convertedContactId && (
            <Button size="small" onClick={() => navigate(`/contacts/${lead.convertedContactId}`)}>
              View Contact
            </Button>
          )}
          {lead.convertedOpportunityId && (
            <Button size="small" onClick={() => navigate(`/opportunities/${lead.convertedOpportunityId}`)}>
              View Opportunity
            </Button>
          )}
        </Alert>
      )}

      <Grid container spacing={3}>
        <Grid item xs={12} md={8}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Lead Information
              </Typography>
              <Divider sx={{ mb: 2 }} />
              <Grid container spacing={2}>
                <Grid item xs={12} sm={6}>
                  {editing ? (
                    <TextField
                      label="First Name"
                      fullWidth
                      size="small"
                      value={form.firstName ?? ''}
                      onChange={(e) => setForm({ ...form, firstName: e.target.value })}
                    />
                  ) : (
                    <Box>
                      <Typography variant="caption" color="text.secondary">First Name</Typography>
                      <Typography>{lead.firstName}</Typography>
                    </Box>
                  )}
                </Grid>
                <Grid item xs={12} sm={6}>
                  {editing ? (
                    <TextField
                      label="Last Name"
                      fullWidth
                      size="small"
                      value={form.lastName ?? ''}
                      onChange={(e) => setForm({ ...form, lastName: e.target.value })}
                    />
                  ) : (
                    <Box>
                      <Typography variant="caption" color="text.secondary">Last Name</Typography>
                      <Typography>{lead.lastName}</Typography>
                    </Box>
                  )}
                </Grid>
                <Grid item xs={12} sm={6}>
                  {editing ? (
                    <TextField
                      label="Email"
                      fullWidth
                      size="small"
                      value={form.email ?? ''}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                    />
                  ) : (
                    <Box>
                      <Typography variant="caption" color="text.secondary">Email</Typography>
                      <Typography>{lead.email}</Typography>
                    </Box>
                  )}
                </Grid>
                <Grid item xs={12} sm={6}>
                  {editing ? (
                    <TextField
                      label="Phone"
                      fullWidth
                      size="small"
                      value={form.phone ?? ''}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    />
                  ) : (
                    <Box>
                      <Typography variant="caption" color="text.secondary">Phone</Typography>
                      <Typography>{lead.phone || '-'}</Typography>
                    </Box>
                  )}
                </Grid>
                <Grid item xs={12} sm={6}>
                  {editing ? (
                    <TextField
                      label="Company"
                      fullWidth
                      size="small"
                      value={form.company ?? ''}
                      onChange={(e) => setForm({ ...form, company: e.target.value })}
                    />
                  ) : (
                    <Box>
                      <Typography variant="caption" color="text.secondary">Company</Typography>
                      <Typography>{lead.company || '-'}</Typography>
                    </Box>
                  )}
                </Grid>
                <Grid item xs={12} sm={6}>
                  {editing ? (
                    <TextField
                      label="Title"
                      fullWidth
                      size="small"
                      value={form.title ?? ''}
                      onChange={(e) => setForm({ ...form, title: e.target.value })}
                    />
                  ) : (
                    <Box>
                      <Typography variant="caption" color="text.secondary">Title</Typography>
                      <Typography>{lead.title || '-'}</Typography>
                    </Box>
                  )}
                </Grid>
                <Grid item xs={12} sm={6}>
                  {editing ? (
                    <FormControl fullWidth size="small">
                      <InputLabel>Status</InputLabel>
                      <Select
                        value={form.status ?? ''}
                        label="Status"
                        onChange={(e) => setForm({ ...form, status: e.target.value as LeadStatus })}
                      >
                        {Object.values(LeadStatus).map((s) => (
                          <MenuItem key={s} value={s}>{s}</MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                  ) : (
                    <Box>
                      <Typography variant="caption" color="text.secondary">Status</Typography>
                      <Box sx={{ mt: 0.5 }}>
                        <Chip label={lead.status} size="small" color={statusColors[lead.status]} />
                      </Box>
                    </Box>
                  )}
                </Grid>
                <Grid item xs={12} sm={6}>
                  {editing ? (
                    <FormControl fullWidth size="small">
                      <InputLabel>Source</InputLabel>
                      <Select
                        value={form.source ?? ''}
                        label="Source"
                        onChange={(e) => setForm({ ...form, source: e.target.value as LeadSource })}
                      >
                        {Object.values(LeadSource).map((s) => (
                          <MenuItem key={s} value={s}>{s}</MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                  ) : (
                    <Box>
                      <Typography variant="caption" color="text.secondary">Source</Typography>
                      <Typography>{lead.source}</Typography>
                    </Box>
                  )}
                </Grid>
                <Grid item xs={12} sm={6}>
                  {editing ? (
                    <TextField
                      label="Estimated Value"
                      fullWidth
                      size="small"
                      type="number"
                      value={form.estimatedValue ?? ''}
                      onChange={(e) => setForm({ ...form, estimatedValue: e.target.value ? Number(e.target.value) : undefined })}
                    />
                  ) : (
                    <Box>
                      <Typography variant="caption" color="text.secondary">Estimated Value</Typography>
                      <Typography>{lead.estimatedValue != null ? `$${lead.estimatedValue.toLocaleString()}` : '-'}</Typography>
                    </Box>
                  )}
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Box>
                    <Typography variant="caption" color="text.secondary">Assigned To</Typography>
                    <Typography>{lead.assignedToName || 'Unassigned'}</Typography>
                  </Box>
                </Grid>
                <Grid item xs={12}>
                  {editing ? (
                    <TextField
                      label="Notes"
                      fullWidth
                      size="small"
                      multiline
                      rows={3}
                      value={form.notes ?? ''}
                      onChange={(e) => setForm({ ...form, notes: e.target.value })}
                    />
                  ) : (
                    <Box>
                      <Typography variant="caption" color="text.secondary">Notes</Typography>
                      <Typography>{lead.notes || '-'}</Typography>
                    </Box>
                  )}
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Activities
              </Typography>
              <Divider sx={{ mb: 1 }} />
              {activities.length === 0 ? (
                <Typography variant="body2" color="text.secondary" sx={{ py: 2 }}>
                  No activities yet
                </Typography>
              ) : (
                <List dense disablePadding>
                  {activities.map((activity) => (
                    <ListItem key={activity.id} disableGutters>
                      <ListItemIcon sx={{ minWidth: 36 }}>
                        {activityIcons[activity.type]}
                      </ListItemIcon>
                      <ListItemText
                        primary={activity.subject}
                        secondary={new Date(activity.createdAt).toLocaleDateString()}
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
            </CardContent>
          </Card>

          <Card sx={{ mt: 2 }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Details
              </Typography>
              <Divider sx={{ mb: 1 }} />
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                <Box>
                  <Typography variant="caption" color="text.secondary">Score</Typography>
                  <Typography variant="body2">{lead.score ?? '-'}</Typography>
                </Box>
                <Box>
                  <Typography variant="caption" color="text.secondary">Created</Typography>
                  <Typography variant="body2">{new Date(lead.createdAt).toLocaleString()}</Typography>
                </Box>
                <Box>
                  <Typography variant="caption" color="text.secondary">Updated</Typography>
                  <Typography variant="body2">{new Date(lead.updatedAt).toLocaleString()}</Typography>
                </Box>
                {lead.tags.length > 0 && (
                  <Box>
                    <Typography variant="caption" color="text.secondary">Tags</Typography>
                    <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap', mt: 0.5 }}>
                      {lead.tags.map((tag) => (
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

      {/* Convert Lead Dialog */}
      <Dialog open={convertOpen} onClose={() => setConvertOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Convert Lead</DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 1 }}>
            <TextField
              label="Account Name"
              fullWidth
              size="small"
              value={convertForm.accountName ?? lead?.company ?? ''}
              onChange={(e) => setConvertForm({ ...convertForm, accountName: e.target.value })}
            />
            <TextField
              label="Opportunity Name"
              fullWidth
              size="small"
              value={convertForm.opportunityName ?? `${lead?.firstName} ${lead?.lastName} - Opportunity`}
              onChange={(e) => setConvertForm({ ...convertForm, opportunityName: e.target.value })}
            />
            <TextField
              label="Estimated Value"
              fullWidth
              size="small"
              type="number"
              value={convertForm.estimatedValue ?? lead?.estimatedValue ?? ''}
              onChange={(e) => setConvertForm({ ...convertForm, estimatedValue: Number(e.target.value) })}
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setConvertOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleConvert} disabled={convertMutation.isPending}>
            {convertMutation.isPending ? 'Converting...' : 'Convert'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete Confirmation */}
      <ConfirmDialog
        open={deleteOpen}
        title="Delete Lead"
        message="Are you sure you want to delete this lead? This action cannot be undone."
        confirmLabel="Delete"
        confirmColor="error"
        loading={deleteMutation.isPending}
        onConfirm={() => deleteMutation.mutate()}
        onCancel={() => setDeleteOpen(false)}
      />
    </Box>
  );
}

export default LeadDetailPage;
