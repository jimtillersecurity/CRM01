import { useQuery } from '@tanstack/react-query';
import {
  Box,
  Card,
  CardContent,
  Grid,
  Typography,
  Skeleton,
  Divider,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
} from '@mui/material';
import {
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import { getDashboardSummary, getPipelineData, getForecastData } from '../api/dashboard';
import { PipelineData, ForecastData } from '../types';
import PageHeader from '../components/common/PageHeader';
import LoadingSpinner from '../components/common/LoadingSpinner';

const COLORS = ['#1976d2', '#2e7d32', '#ed6c02', '#9c27b0', '#d32f2f', '#0288d1', '#7b1fa2', '#388e3c'];

function formatCurrency(value: number): string {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(value);
}

function PipelineSummary({ data, loading }: { data: PipelineData[]; loading: boolean }) {
  if (loading) {
    return <Skeleton variant="rectangular" height={350} />;
  }

  return (
    <Box>
      <ResponsiveContainer width="100%" height={350}>
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="stageName" fontSize={12} />
          <YAxis tickFormatter={(v: number) => `$${(v / 1000).toFixed(0)}k`} fontSize={12} />
          <Tooltip formatter={(value: number) => formatCurrency(value)} />
          <Legend />
          <Bar dataKey="totalAmount" name="Total Amount" fill="#1976d2" radius={[4, 4, 0, 0]} />
          <Bar dataKey="weightedAmount" name="Weighted Amount" fill="#90caf9" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
      <TableContainer component={Paper} variant="outlined" sx={{ mt: 2 }}>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>Stage</TableCell>
              <TableCell align="right">Count</TableCell>
              <TableCell align="right">Total Amount</TableCell>
              <TableCell align="right">Weighted Amount</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {data.map((row) => (
              <TableRow key={row.stageId}>
                <TableCell>{row.stageName}</TableCell>
                <TableCell align="right">{row.count}</TableCell>
                <TableCell align="right">{formatCurrency(row.totalAmount)}</TableCell>
                <TableCell align="right">{formatCurrency(row.weightedAmount)}</TableCell>
              </TableRow>
            ))}
            <TableRow>
              <TableCell><strong>Total</strong></TableCell>
              <TableCell align="right"><strong>{data.reduce((sum, r) => sum + r.count, 0)}</strong></TableCell>
              <TableCell align="right"><strong>{formatCurrency(data.reduce((sum, r) => sum + r.totalAmount, 0))}</strong></TableCell>
              <TableCell align="right"><strong>{formatCurrency(data.reduce((sum, r) => sum + r.weightedAmount, 0))}</strong></TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
}

function ForecastSummary({ data, loading }: { data: ForecastData[]; loading: boolean }) {
  if (loading) {
    return <Skeleton variant="rectangular" height={300} />;
  }

  return (
    <Box>
      <ResponsiveContainer width="100%" height={300}>
        <PieChart>
          <Pie
            data={data}
            dataKey="totalAmount"
            nameKey="category"
            cx="50%"
            cy="50%"
            outerRadius={100}
            label={({ category, totalAmount }: { category: string; totalAmount: number }) =>
              `${category}: ${formatCurrency(totalAmount)}`
            }
          >
            {data.map((_, index) => (
              <Cell key={index} fill={COLORS[index % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip formatter={(value: number) => formatCurrency(value)} />
          <Legend />
        </PieChart>
      </ResponsiveContainer>
    </Box>
  );
}

function ReportsPage() {
  const { data: summaryData, isLoading: summaryLoading } = useQuery({
    queryKey: ['dashboard', 'summary'],
    queryFn: () => getDashboardSummary(),
    select: (res) => res.data,
  });

  const { data: pipelineData, isLoading: pipelineLoading } = useQuery({
    queryKey: ['dashboard', 'pipeline'],
    queryFn: () => getPipelineData(),
    select: (res) => res.data,
  });

  const { data: forecastData, isLoading: forecastLoading } = useQuery({
    queryKey: ['dashboard', 'forecast'],
    queryFn: () => getForecastData(),
    select: (res) => res.data,
  });

  const summary = summaryData;

  return (
    <Box>
      <PageHeader
        title="Reports"
        subtitle="Sales reports and analytics"
        breadcrumbs={[{ label: 'Dashboard', path: '/dashboard' }, { label: 'Reports' }]}
      />

      {/* Key Metrics */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography variant="body2" color="text.secondary">Win Rate</Typography>
              {summaryLoading ? <Skeleton width={80} height={40} /> : (
                <Typography variant="h4" fontWeight={700}>{(summary?.winRate ?? 0).toFixed(1)}%</Typography>
              )}
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography variant="body2" color="text.secondary">Conversion Rate</Typography>
              {summaryLoading ? <Skeleton width={80} height={40} /> : (
                <Typography variant="h4" fontWeight={700}>{(summary?.conversionRate ?? 0).toFixed(1)}%</Typography>
              )}
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography variant="body2" color="text.secondary">Avg Deal Size</Typography>
              {summaryLoading ? <Skeleton width={80} height={40} /> : (
                <Typography variant="h4" fontWeight={700}>{formatCurrency(summary?.avgDealSize ?? 0)}</Typography>
              )}
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography variant="body2" color="text.secondary">Open Opportunities</Typography>
              {summaryLoading ? <Skeleton width={80} height={40} /> : (
                <Typography variant="h4" fontWeight={700}>{summary?.openOpportunities ?? 0}</Typography>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Pipeline Summary */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Pipeline Summary
          </Typography>
          <Divider sx={{ mb: 2 }} />
          <PipelineSummary data={pipelineData ?? []} loading={pipelineLoading} />
        </CardContent>
      </Card>

      {/* Forecast & Performance */}
      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <Card sx={{ height: '100%' }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Forecast by Category
              </Typography>
              <Divider sx={{ mb: 2 }} />
              <ForecastSummary data={forecastData ?? []} loading={forecastLoading} />
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={6}>
          <Card sx={{ height: '100%' }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Period Performance
              </Typography>
              <Divider sx={{ mb: 2 }} />
              {summaryLoading ? (
                <>
                  {[...Array(4)].map((_, i) => <Skeleton key={i} height={48} />)}
                </>
              ) : (
                <TableContainer>
                  <Table size="small">
                    <TableBody>
                      <TableRow>
                        <TableCell>Total Pipeline</TableCell>
                        <TableCell align="right"><strong>{formatCurrency(summary?.totalPipeline ?? 0)}</strong></TableCell>
                      </TableRow>
                      <TableRow>
                        <TableCell>Weighted Pipeline</TableCell>
                        <TableCell align="right"><strong>{formatCurrency(summary?.weightedPipeline ?? 0)}</strong></TableCell>
                      </TableRow>
                      <TableRow>
                        <TableCell>Closed Won (This Period)</TableCell>
                        <TableCell align="right"><strong>{summary?.closedWonThisPeriod ?? 0}</strong></TableCell>
                      </TableRow>
                      <TableRow>
                        <TableCell>Closed Lost (This Period)</TableCell>
                        <TableCell align="right"><strong>{summary?.closedLostThisPeriod ?? 0}</strong></TableCell>
                      </TableRow>
                      <TableRow>
                        <TableCell>New Leads (This Period)</TableCell>
                        <TableCell align="right"><strong>{summary?.newLeadsThisPeriod ?? 0}</strong></TableCell>
                      </TableRow>
                    </TableBody>
                  </Table>
                </TableContainer>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
}

export default ReportsPage;
