import api from './axiosClient';
import {
  Lead,
  CreateLead,
  UpdateLead,
  ConvertLeadRequest,
  PaginatedResult,
  QueryParams,
  Opportunity,
  Contact,
} from '../types';

export const getLeads = (params?: QueryParams) =>
  api.get<PaginatedResult<Lead>>('/api/leads', { params });

export const getLead = (id: string) =>
  api.get<Lead>(`/api/leads/${id}`);

export const createLead = (data: CreateLead) =>
  api.post<Lead>('/api/leads', data);

export const updateLead = (id: string, data: UpdateLead) =>
  api.put<Lead>(`/api/leads/${id}`, data);

export const deleteLead = (id: string) =>
  api.delete(`/api/leads/${id}`);

export const convertLead = (data: ConvertLeadRequest) =>
  api.post<{ contact: Contact; opportunity?: Opportunity }>('/api/leads/convert', data);

export const bulkDeleteLeads = (ids: string[]) =>
  api.post('/api/leads/bulk-delete', { ids });

export const bulkAssignLeads = (ids: string[], assignedToId: string) =>
  api.post('/api/leads/bulk-assign', { ids, assignedToId });

export const exportLeads = (params?: QueryParams) =>
  api.get('/api/leads/export', { params, responseType: 'blob' });
