import api from './axiosClient';
import {
  DashboardSummary,
  PipelineData,
  ForecastData,
  WaterfallData,
} from '../types';

interface DashboardFilters {
  startDate?: string;
  endDate?: string;
  userId?: string;
  teamId?: string;
}

export const getDashboardSummary = (filters?: DashboardFilters) =>
  api.get<DashboardSummary>('/api/dashboard/summary', { params: filters });

export const getPipelineData = (filters?: DashboardFilters) =>
  api.get<PipelineData[]>('/api/dashboard/pipeline', { params: filters });

export const getForecastData = (filters?: DashboardFilters) =>
  api.get<ForecastData[]>('/api/dashboard/forecast', { params: filters });

export const getWaterfallData = (filters?: DashboardFilters) =>
  api.get<WaterfallData[]>('/api/dashboard/waterfall', { params: filters });
