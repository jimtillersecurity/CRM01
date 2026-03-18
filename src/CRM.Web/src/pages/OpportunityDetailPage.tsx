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
  Alert,
  Stepper,
  Step,
  StepLabel,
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
import { getOpportunity, updateOpportunity, deleteOpportunity, getSalesStages, moveOpportunityStage } from '../api/opportunities';
import { getActivitiesByEntity } from '../api/activities';
import {
  UpdateOpportunity,
  Activity,
  SalesStage,
  ActivityType,
  EntityType,
  OpportunityStatus,
  ForecastCategory,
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

const statusColors: Record<OpportunityStatus, 'default' | 'primary' | 'success' | 'error' | 'warning'> = {
  [OpportunityStatus.Open]: 'primary',
  [OpportunityStatus.Won]: 'success',
  [OpportunityStatus.Lost]: 'error',
  [OpportunityStatus.Abandoned]: 'warning',
};

function formatCurrency(value: number): string {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(value);
}

function OpportunityDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState<UpdateOpportunity>({});
  const [deleteOpen, setDeleteOpen] = useState(false);

  const { data: opportunity, isLoading } = useQuery({
    queryKey: ['opportunities', id],
    queryFn: () => getOpportunity(id!),
    select: (res) => res.data,
    enabled: !!id,
  });

  const { data: stagesData } = useQuery({
    queryKey: ['salesStages'],
    queryFn: () => getSalesStages(),
    select: (res) => res.data,
  });

  const { data: activitiesData } = useQuery({
    queryKey: ['activities', 'opportunity', id],
    queryFn: () => getActivitiesByEntity(EntityType.Opportunity, id!),
    select: (res) => res.data,
    enabled: !!id,
  });

  const updateMutation = useMutation({
    mutationFn: (data: UpdateOpportunity) => updateOpportunity(id!, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['opportunities', id] });
      setEditing(false);
    },
  });

  const moveStageMutation = useMutation({
    mutationFn: (stageId: string) => moveOpportunityStage(id!, stageId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['opportunities', id] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: () => deleteOpportunity(id!),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['opportunities'] });
      navigate('/opportunities');
    },
  });

  const stages: SalesStage[] = (stagesData ?? []).filter((s) => s.isActive).sort((a, b) => a.sortOrder - b.sortOrder);

  const startEditing = () => {
    if (!opportunity) return;
    setForm({
      name: opportunity.name,
      amount: opportunity.amount,
      expectedCloseDate: opportunity.expectedCloseDate,
      description: opportunity.description,
      nextStep: opportunity.nextStep,
      forecastCategory: opportunity.forecastCategory,
      status: opportunity.status,
    });
    setEditing(true);
  };

  const handleSave = () => {
    updateMutation.mutate(form);
  };

  if (isLoading) {
    return <LoadingSpinner fullPage message="Loading opportunity..." />;
  }

  if (!opportunity) {
    return (
      <Box>
        <PageHeader title="Opportunity Not Found" breadcrumbs={[{ label: 'Opportunities', path: '/opportunities' }, { label: 'Not Found' }]} />
        <Alert severity="error">The requested opportunity could not be found.</Alert>
      </Box>
    );
  }

  const activities: Activity[] = activitiesData?.items ?? [];
  const currentStageIndex = stages.findIndex((s) => s.id === opportunity.stageId);

  return (
    <Box>
      <PageHeader
        title={opportunity.name}
        subtitle={`${opportunity.accountName} - ${formatCurrency(opportunity.amount)}`}
        breadcrumbs={[
          { label: 'Dashboard', path: '/dashboard' },
          { label: 'Opportunities', path: '/opportunities' },
          { label: opportunity.name },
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

      {/* Stage Progress */}
      {opportunity.status === OpportunityStatus.Open && stages.length > 0 && (
        <Card sx={{ mb: 3 }}>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Sales Stage
            </Typography>
            <Stepper activeStep={currentStageIndex} alternativeLabel>
              {stages.map((stage) => (
                <Step
                  key={stage.id}
                  completed={stages.indexOf(stage) < currentStageIndex}
                  sx={{ cursor: 'pointer' }}
                  onClick={() => {
                    if (stage.id !== opportunity.stageId) {
                      moveStageMutation.mutate(stage.id);
                    }
                  }}
                >
                  <StepLabel>{stage.name}</StepLabel>
                </Step>
              ))}
            </Stepper>
          </CardContent>
        </Card>
      )}

      {opportunity.status !== OpportunityStatus.Open && (
        <Alert
          severity={opportunity.status === OpportunityStatus.Won ? 'success' : 'error'}
          sx={{ mb: 3 }}
        >
          This opportunity is {opportunity.status.toLowerCase()}.
          {opportunity.actualCloseDate && ` Closed on ${new Date(opportunity.actualCloseDate).toLocaleDateString()}.`}
          {opportunity.lossReason && ` Reason: ${opportunity.lossReason}`}
        </Alert>
      )}

      <Grid container spacing={3}>
        <Grid item xs={12} md={8}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Opportunity Information
              </Typography>
              <Divider sx={{ mb: 2 }} />
              <Grid container spacing={2}>
                <Grid item xs={12} sm={6}>
                  {editing ? (
                    <TextField label="Name" fullWidth size="small" value={form.name ?? ''} onChange={(e) => setForm({ ...form, name: e.target.value })} />
                  ) : (
                    <Box><Typography variant="caption" color="text.secondary">Name</Typography><Typography>{opportunity.name}</Typography></Box>
                  )}
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Box>
                    <Typography variant="caption" color="text.secondary">Account</Typography>
                    <Typography>
                      <Button size="small" sx={{ p: 0, minWidth: 0, textTransform: 'none' }} onClick={() => navigate(`/accounts/${opportunity.accountId}`)}>
                        {opportunity.accountName}
                      </Button>
                    </Typography>
                  </Box>
                </Grid>
                <Grid item xs={12} sm={6}>
                  {editing ? (
                    <TextField label="Amount" fullWidth size="small" type="number" value={form.amount ?? ''} onChange={(e) => setForm({ ...form, amount: Number(e.target.value) })} />
                  ) : (
                    <Box><Typography variant="caption" color="text.secondary">Amount</Typography><Typography>{formatCurrency(opportunity.amount)}</Typography></Box>
                  )}
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Box>
                    <Typography variant="caption" color="text.secondary">Probability</Typography>
                    <Typography>{opportunity.probability}%</Typography>
                  </Box>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Box>
                    <Typography variant="caption" color="text.secondary">Weighted Amount</Typography>
                    <Typography>{formatCurrency(opportunity.weightedAmount)}</Typography>
                  </Box>
                </Grid>
                <Grid item xs={12} sm={6}>
                  {editing ? (
                    <TextField label="Expected Close Date" fullWidth size="small" type="date" InputLabelProps={{ shrink: true }} value={form.expectedCloseDate?.split('T')[0] ?? ''} onChange={(e) => setForm({ ...form, expectedCloseDate: e.target.value })} />
                  ) : (
                    <Box><Typography variant="caption" color="text.secondary">Expected Close Date</Typography><Typography>{new Date(opportunity.expectedCloseDate).toLocaleDateString()}</Typography></Box>
                  )}
                </Grid>
                <Grid item xs={12} sm={6}>
                  {editing ? (
                    <FormControl fullWidth size="small">
                      <InputLabel>Forecast Category</InputLabel>
                      <Select value={form.forecastCategory ?? ''} label="Forecast Category" onChange={(e) => setForm({ ...form, forecastCategory: e.target.value as ForecastCategory })}>
                        {Object.values(ForecastCategory).map((fc) => (
                          <MenuItem key={fc} value={fc}>{fc}</MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                  ) : (
                    <Box><Typography variant="caption" color="text.secondary">Forecast Category</Typography><Typography>{opportunity.forecastCategory}</Typography></Box>
                  )}
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Box>
                    <Typography variant="caption" color="text.secondary">Status</Typography>
                    <Box sx={{ mt: 0.5 }}>
                      <Chip label={opportunity.status} size="small" color={statusColors[opportunity.status]} />
                    </Box>
                  </Box>
                </Grid>
                <Grid item xs={12} sm={6}>
                  {editing ? (
                    <TextField label="Next Step" fullWidth size="small" value={form.nextStep ?? ''} onChange={(e) => setForm({ ...form, nextStep: e.target.value })} />
                  ) : (
                    <Box><Typography variant="caption" color="text.secondary">Next Step</Typography><Typography>{opportunity.nextStep || '-'}</Typography></Box>
                  )}
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Box>
                    <Typography variant="caption" color="text.secondary">Contact</Typography>
                    <Typography>
                      {opportunity.contactName ? (
                        <Button size="small" sx={{ p: 0, minWidth: 0, textTransform: 'none' }} onClick={() => navigate(`/contacts/${opportunity.contactId}`)}>
                          {opportunity.contactName}
                        </Button>
                      ) : '-'}
                    </Typography>
                  </Box>
                </Grid>
                <Grid item xs={12}>
                  {editing ? (
                    <TextField label="Description" fullWidth size="small" multiline rows={3} value={form.description ?? ''} onChange={(e) => setForm({ ...form, description: e.target.value })} />
                  ) : (
                    <Box><Typography variant="caption" color="text.secondary">Description</Typography><Typography>{opportunity.description || '-'}</Typography></Box>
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
                  <Typography variant="caption" color="text.secondary">Owner</Typography>
                  <Typography variant="body2">{opportunity.assignedToName || 'Unassigned'}</Typography>
                </Box>
                <Box>
                  <Typography variant="caption" color="text.secondary">Stage</Typography>
                  <Typography variant="body2">{opportunity.stageName}</Typography>
                </Box>
                <Box>
                  <Typography variant="caption" color="text.secondary">Created</Typography>
                  <Typography variant="body2">{new Date(opportunity.createdAt).toLocaleString()}</Typography>
                </Box>
                <Box>
                  <Typography variant="caption" color="text.secondary">Updated</Typography>
                  <Typography variant="body2">{new Date(opportunity.updatedAt).toLocaleString()}</Typography>
                </Box>
                {opportunity.tags.length > 0 && (
                  <Box>
                    <Typography variant="caption" color="text.secondary">Tags</Typography>
                    <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap', mt: 0.5 }}>
                      {opportunity.tags.map((tag) => (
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
        title="Delete Opportunity"
        message="Are you sure you want to delete this opportunity? This action cannot be undone."
        confirmLabel="Delete"
        confirmColor="error"
        loading={deleteMutation.isPending}
        onConfirm={() => deleteMutation.mutate()}
        onCancel={() => setDeleteOpen(false)}
      />
    </Box>
  );
}

export default OpportunityDetailPage;
