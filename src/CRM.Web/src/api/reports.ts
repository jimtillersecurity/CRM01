import api from './axiosClient';
import {
  ReportDefinition,
  ReportResult,
  PaginatedResult,
  QueryParams,
} from '../types';

export const getReports = (params?: QueryParams) =>
  api.get<PaginatedResult<ReportDefinition>>('/api/reports', { params });

export const getReport = (id: string) =>
  api.get<ReportDefinition>(`/api/reports/${id}`);

export const createReport = (data: Partial<ReportDefinition>) =>
  api.post<ReportDefinition>('/api/reports', data);

export const updateReport = (id: string, data: Partial<ReportDefinition>) =>
  api.put<ReportDefinition>(`/api/reports/${id}`, data);

export const deleteReport = (id: string) =>
  api.delete(`/api/reports/${id}`);

export const runReport = (id: string, params?: QueryParams) =>
  api.get<ReportResult>(`/api/reports/${id}/run`, { params });

export const exportReport = (id: string, format: 'csv' | 'xlsx') =>
  api.get(`/api/reports/${id}/export`, { params: { format }, responseType: 'blob' });
