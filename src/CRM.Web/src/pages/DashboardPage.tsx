import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Chip,
  Skeleton,
} from '@mui/material';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import PeopleIcon from '@mui/icons-material/People';
import AttachMoneyIcon from '@mui/icons-material/AttachMoney';
import EventIcon from '@mui/icons-material/Event';
import PhoneIcon from '@mui/icons-material/Phone';
import EmailIcon from '@mui/icons-material/Email';
import MeetingRoomIcon from '@mui/icons-material/MeetingRoom';
import TaskIcon from '@mui/icons-material/Task';
import NoteIcon from '@mui/icons-material/Note';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { getDashboardSummary, getPipelineData } from '../api/dashboard';
import { Activity, ActivityType, PipelineData } from '../types';
import PageHeader from '../components/common/PageHeader';
import LoadingSpinner from '../components/common/LoadingSpinner';

const activityIcons: Record<ActivityType, React.ReactNode> = {
  [ActivityType.Call]: <PhoneIcon fontSize="small" />,
  [ActivityType.Email]: <EmailIcon fontSize="small" />,
  [ActivityType.Meeting]: <MeetingRoomIcon fontSize="small" />,
  [ActivityType.Task]: <TaskIcon fontSize="small" />,
  [ActivityType.Note]: <NoteIcon fontSize="small" />,
};

interface SummaryCardProps {
  title: string;
  value: string | number;
  icon: React.ReactNode;
  color: string;
  loading?: boolean;
}

function SummaryCard({ title, value, icon, color, loading }: SummaryCardProps) {
  return (
    <Card sx={{ height: '100%' }}>
      <CardContent>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <Box>
            <Typography variant="body2" color="text.secondary" gutterBottom>
              {title}
            </Typography>
            {loading ? (
              <Skeleton width={100} height={40} />
            ) : (
              <Typography variant="h4" fontWeight={700}>
                {value}
              </Typography>
            )}
          </Box>
          <Box
            sx={{
              bgcolor: `${color}15`,
              borderRadius: 2,
              p: 1,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color,
            }}
          >
            {icon}
          </Box>
        </Box>
      </CardContent>
    </Card>
  );
}

function formatCurrency(value: number): string {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(value);
}

function PipelineChart({ data, loading }: { data: PipelineData[]; loading: boolean }) {
  if (loading) {
    return (
      <Card sx={{ height: '100%' }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Pipeline by Stage
          </Typography>
          <Skeleton variant="rectangular" height={300} />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card sx={{ height: '100%' }}>
      <CardContent>
        <Typography variant="h6" gutterBottom>
          Pipeline by Stage
        </Typography>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="stageName" fontSize={12} />
            <YAxis tickFormatter={(v: number) => `$${(v / 1000).toFixed(0)}k`} fontSize={12} />
            <Tooltip formatter={(value: number) => formatCurrency(value)} />
            <Bar dataKey="totalAmount" name="Total Amount" fill="#1976d2" radius={[4, 4, 0, 0]} />
            <Bar dataKey="weightedAmount" name="Weighted Amount" fill="#90caf9" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}

function RecentActivities({ activities, loading }: { activities: Activity[]; loading: boolean }) {
  if (loading) {
    return (
      <Card sx={{ height: '100%' }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Recent Activities
          </Typography>
          {[...Array(5)].map((_, i) => (
            <Skeleton key={i} height={48} />
          ))}
        </CardContent>
      </Card>
    );
  }

  return (
    <Card sx={{ height: '100%' }}>
      <CardContent>
        <Typography variant="h6" gutterBottom>
          Recent Activities
        </Typography>
        {activities.length === 0 ? (
          <Typography variant="body2" color="text.secondary">
            No recent activities
          </Typography>
        ) : (
          <List dense disablePadding>
            {activities.slice(0, 10).map((activity) => (
              <ListItem key={activity.id} disableGutters>
                <ListItemIcon sx={{ minWidth: 36 }}>
                  {activityIcons[activity.type]}
                </ListItemIcon>
                <ListItemText
                  primary={activity.subject}
                  secondary={`${activity.relatedEntityName} - ${new Date(activity.createdAt).toLocaleDateString()}`}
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
  );
}

function DashboardPage() {
  const { data: summaryRes, isLoading: summaryLoading } = useQuery({
    queryKey: ['dashboard', 'summary'],
    queryFn: () => getDashboardSummary(),
    select: (res) => res.data,
  });

  const { data: pipelineRes, isLoading: pipelineLoading } = useQuery({
    queryKey: ['dashboard', 'pipeline'],
    queryFn: () => getPipelineData(),
    select: (res) => res.data,
  });

  const summary = summaryRes;
  const pipeline = pipelineRes ?? [];

  const cards = useMemo(
    () => [
      {
        title: 'New Leads',
        value: summary?.newLeadsThisPeriod ?? 0,
        icon: <PeopleIcon />,
        color: '#1976d2',
      },
      {
        title: 'Total Pipeline',
        value: formatCurrency(summary?.totalPipeline ?? 0),
        icon: <TrendingUpIcon />,
        color: '#2e7d32',
      },
      {
        title: 'Won Deals',
        value: summary?.closedWonThisPeriod ?? 0,
        icon: <AttachMoneyIcon />,
        color: '#ed6c02',
      },
      {
        title: 'Activities Due',
        value: summary?.recentActivities.filter((a) => a.status !== 'Completed').length ?? 0,
        icon: <EventIcon />,
        color: '#9c27b0',
      },
    ],
    [summary],
  );

  if (summaryLoading && !summary) {
    return <LoadingSpinner fullPage message="Loading dashboard..." />;
  }

  return (
    <Box>
      <PageHeader title="Dashboard" subtitle="Overview of your sales performance" />

      <Grid container spacing={3} sx={{ mb: 3 }}>
        {cards.map((card) => (
          <Grid item xs={12} sm={6} md={3} key={card.title}>
            <SummaryCard {...card} loading={summaryLoading} />
          </Grid>
        ))}
      </Grid>

      <Grid container spacing={3}>
        <Grid item xs={12} md={8}>
          <PipelineChart data={pipeline} loading={pipelineLoading} />
        </Grid>
        <Grid item xs={12} md={4}>
          <RecentActivities
            activities={summary?.recentActivities ?? []}
            loading={summaryLoading}
          />
        </Grid>
      </Grid>
    </Box>
  );
}

export default DashboardPage;
