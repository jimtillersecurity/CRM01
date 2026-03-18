import api from './axiosClient';
import { Quota, CreateQuota, PaginatedResult, QueryParams } from '../types';

export const getQuotas = (params?: QueryParams) =>
  api.get<PaginatedResult<Quota>>('/api/quotas', { params });

export const getQuota = (id: string) =>
  api.get<Quota>(`/api/quotas/${id}`);

export const createQuota = (data: CreateQuota) =>
  api.post<Quota>('/api/quotas', data);

export const updateQuota = (id: string, data: Partial<CreateQuota>) =>
  api.put<Quota>(`/api/quotas/${id}`, data);

export const deleteQuota = (id: string) =>
  api.delete(`/api/quotas/${id}`);

export const getQuotasByUser = (userId: string, params?: QueryParams) =>
  api.get<PaginatedResult<Quota>>(`/api/quotas/user/${userId}`, { params });

export const getQuotaAttainment = (params?: { year?: number; period?: string }) =>
  api.get<Quota[]>('/api/quotas/attainment', { params });
