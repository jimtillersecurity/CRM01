import api from './axiosClient';
import {
  Opportunity,
  CreateOpportunity,
  UpdateOpportunity,
  PaginatedResult,
  QueryParams,
  SalesStage,
} from '../types';

export const getOpportunities = (params?: QueryParams) =>
  api.get<PaginatedResult<Opportunity>>('/api/opportunities', { params });

export const getOpportunity = (id: string) =>
  api.get<Opportunity>(`/api/opportunities/${id}`);

export const createOpportunity = (data: CreateOpportunity) =>
  api.post<Opportunity>('/api/opportunities', data);

export const updateOpportunity = (id: string, data: UpdateOpportunity) =>
  api.put<Opportunity>(`/api/opportunities/${id}`, data);

export const deleteOpportunity = (id: string) =>
  api.delete(`/api/opportunities/${id}`);

export const moveOpportunityStage = (id: string, stageId: string) =>
  api.patch<Opportunity>(`/api/opportunities/${id}/stage`, { stageId });

export const getSalesStages = () =>
  api.get<SalesStage[]>('/api/sales-stages');

export const getOpportunitiesByAccount = (accountId: string, params?: QueryParams) =>
  api.get<PaginatedResult<Opportunity>>(`/api/accounts/${accountId}/opportunities`, { params });

export const bulkDeleteOpportunities = (ids: string[]) =>
  api.post('/api/opportunities/bulk-delete', { ids });

export const exportOpportunities = (params?: QueryParams) =>
  api.get('/api/opportunities/export', { params, responseType: 'blob' });
