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
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import SaveIcon from '@mui/icons-material/Save';
import CancelIcon from '@mui/icons-material/Cancel';
import DeleteIcon from '@mui/icons-material/Delete';
import PhoneIcon from '@mui/icons-material/Phone';
import EmailIcon from '@mui/icons-material/Email';
import MeetingRoomIcon from '@mui/icons-material/MeetingRoom';
import TaskIcon from '@mui/icons-material/Task';
import NoteIcon from '@mui/icons-material/Note';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import { getContact, updateContact, deleteContact } from '../api/contacts';
import { getActivitiesByEntity } from '../api/activities';
import { getOpportunities } from '../api/opportunities';
import {
  UpdateContact,
  Activity,
  Opportunity,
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

function ContactDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState<UpdateContact>({});
  const [deleteOpen, setDeleteOpen] = useState(false);

  const { data: contact, isLoading } = useQuery({
    queryKey: ['contacts', id],
    queryFn: () => getContact(id!),
    select: (res) => res.data,
    enabled: !!id,
  });

  const { data: activitiesData } = useQuery({
    queryKey: ['activities', 'contact', id],
    queryFn: () => getActivitiesByEntity(EntityType.Contact, id!),
    select: (res) => res.data,
    enabled: !!id,
  });

  const { data: opportunitiesData } = useQuery({
    queryKey: ['opportunities', 'contact', id],
    queryFn: () => getOpportunities({ contactId: id }),
    select: (res) => res.data,
    enabled: !!id,
  });

  const updateMutation = useMutation({
    mutationFn: (data: UpdateContact) => updateContact(id!, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['contacts', id] });
      setEditing(false);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: () => deleteContact(id!),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['contacts'] });
      navigate('/contacts');
    },
  });

  const startEditing = () => {
    if (!contact) return;
    setForm({
      firstName: contact.firstName,
      lastName: contact.lastName,
      email: contact.email,
      phone: contact.phone,
      mobilePhone: contact.mobilePhone,
      title: contact.title,
      department: contact.department,
      notes: contact.notes,
    });
    setEditing(true);
  };

  const handleSave = () => {
    updateMutation.mutate(form);
  };

  if (isLoading) {
    return <LoadingSpinner fullPage message="Loading contact..." />;
  }

  if (!contact) {
    return (
      <Box>
        <PageHeader title="Contact Not Found" breadcrumbs={[{ label: 'Contacts', path: '/contacts' }, { label: 'Not Found' }]} />
        <Alert severity="error">The requested contact could not be found.</Alert>
      </Box>
    );
  }

  const activities: Activity[] = activitiesData?.items ?? [];
  const opportunities: Opportunity[] = opportunitiesData?.items ?? [];

  return (
    <Box>
      <PageHeader
        title={`${contact.firstName} ${contact.lastName}`}
        subtitle={contact.accountName ? `${contact.title ?? ''} at ${contact.accountName}` : contact.title}
        breadcrumbs={[
          { label: 'Dashboard', path: '/dashboard' },
          { label: 'Contacts', path: '/contacts' },
          { label: `${contact.firstName} ${contact.lastName}` },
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
                Contact Information
              </Typography>
              <Divider sx={{ mb: 2 }} />
              <Grid container spacing={2}>
                <Grid item xs={12} sm={6}>
                  {editing ? (
                    <TextField label="First Name" fullWidth size="small" value={form.firstName ?? ''} onChange={(e) => setForm({ ...form, firstName: e.target.value })} />
                  ) : (
                    <Box><Typography variant="caption" color="text.secondary">First Name</Typography><Typography>{contact.firstName}</Typography></Box>
                  )}
                </Grid>
                <Grid item xs={12} sm={6}>
                  {editing ? (
                    <TextField label="Last Name" fullWidth size="small" value={form.lastName ?? ''} onChange={(e) => setForm({ ...form, lastName: e.target.value })} />
                  ) : (
                    <Box><Typography variant="caption" color="text.secondary">Last Name</Typography><Typography>{contact.lastName}</Typography></Box>
                  )}
                </Grid>
                <Grid item xs={12} sm={6}>
                  {editing ? (
                    <TextField label="Email" fullWidth size="small" value={form.email ?? ''} onChange={(e) => setForm({ ...form, email: e.target.value })} />
                  ) : (
                    <Box><Typography variant="caption" color="text.secondary">Email</Typography><Typography>{contact.email}</Typography></Box>
                  )}
                </Grid>
                <Grid item xs={12} sm={6}>
                  {editing ? (
                    <TextField label="Phone" fullWidth size="small" value={form.phone ?? ''} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
                  ) : (
                    <Box><Typography variant="caption" color="text.secondary">Phone</Typography><Typography>{contact.phone || '-'}</Typography></Box>
                  )}
                </Grid>
                <Grid item xs={12} sm={6}>
                  {editing ? (
                    <TextField label="Mobile Phone" fullWidth size="small" value={form.mobilePhone ?? ''} onChange={(e) => setForm({ ...form, mobilePhone: e.target.value })} />
                  ) : (
                    <Box><Typography variant="caption" color="text.secondary">Mobile Phone</Typography><Typography>{contact.mobilePhone || '-'}</Typography></Box>
                  )}
                </Grid>
                <Grid item xs={12} sm={6}>
                  {editing ? (
                    <TextField label="Title" fullWidth size="small" value={form.title ?? ''} onChange={(e) => setForm({ ...form, title: e.target.value })} />
                  ) : (
                    <Box><Typography variant="caption" color="text.secondary">Title</Typography><Typography>{contact.title || '-'}</Typography></Box>
                  )}
                </Grid>
                <Grid item xs={12} sm={6}>
                  {editing ? (
                    <TextField label="Department" fullWidth size="small" value={form.department ?? ''} onChange={(e) => setForm({ ...form, department: e.target.value })} />
                  ) : (
                    <Box><Typography variant="caption" color="text.secondary">Department</Typography><Typography>{contact.department || '-'}</Typography></Box>
                  )}
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Box>
                    <Typography variant="caption" color="text.secondary">Account</Typography>
                    <Typography>
                      {contact.accountName ? (
                        <Button size="small" sx={{ p: 0, minWidth: 0, textTransform: 'none' }} onClick={() => navigate(`/accounts/${contact.accountId}`)}>
                          {contact.accountName}
                        </Button>
                      ) : '-'}
                    </Typography>
                  </Box>
                </Grid>
                <Grid item xs={12}>
                  {editing ? (
                    <TextField label="Notes" fullWidth size="small" multiline rows={3} value={form.notes ?? ''} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
                  ) : (
                    <Box><Typography variant="caption" color="text.secondary">Notes</Typography><Typography>{contact.notes || '-'}</Typography></Box>
                  )}
                </Grid>
              </Grid>
            </CardContent>
          </Card>

          {/* Opportunities */}
          <Card sx={{ mt: 3 }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Opportunities
              </Typography>
              <Divider sx={{ mb: 1 }} />
              {opportunities.length === 0 ? (
                <Typography variant="body2" color="text.secondary" sx={{ py: 2 }}>
                  No opportunities linked to this contact
                </Typography>
              ) : (
                <List dense disablePadding>
                  {opportunities.map((opp) => (
                    <ListItem
                      key={opp.id}
                      disableGutters
                      sx={{ cursor: 'pointer' }}
                      onClick={() => navigate(`/opportunities/${opp.id}`)}
                    >
                      <ListItemIcon sx={{ minWidth: 36 }}>
                        <TrendingUpIcon fontSize="small" />
                      </ListItemIcon>
                      <ListItemText
                        primary={opp.name}
                        secondary={`${opp.stageName} - $${opp.amount.toLocaleString()}`}
                        primaryTypographyProps={{ variant: 'body2' }}
                        secondaryTypographyProps={{ variant: 'caption' }}
                      />
                      <Chip
                        label={opp.status}
                        size="small"
                        color={opportunityStatusColors[opp.status]}
                        sx={{ height: 20, fontSize: '0.65rem' }}
                      />
                    </ListItem>
                  ))}
                </List>
              )}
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
                  <Typography variant="caption" color="text.secondary">Assigned To</Typography>
                  <Typography variant="body2">{contact.assignedToName || 'Unassigned'}</Typography>
                </Box>
                <Box>
                  <Typography variant="caption" color="text.secondary">Created</Typography>
                  <Typography variant="body2">{new Date(contact.createdAt).toLocaleString()}</Typography>
                </Box>
                <Box>
                  <Typography variant="caption" color="text.secondary">Updated</Typography>
                  <Typography variant="body2">{new Date(contact.updatedAt).toLocaleString()}</Typography>
                </Box>
                {contact.tags.length > 0 && (
                  <Box>
                    <Typography variant="caption" color="text.secondary">Tags</Typography>
                    <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap', mt: 0.5 }}>
                      {contact.tags.map((tag) => (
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
        title="Delete Contact"
        message="Are you sure you want to delete this contact? This action cannot be undone."
        confirmLabel="Delete"
        confirmColor="error"
        loading={deleteMutation.isPending}
        onConfirm={() => deleteMutation.mutate()}
        onCancel={() => setDeleteOpen(false)}
      />
    </Box>
  );
}

export default ContactDetailPage;
