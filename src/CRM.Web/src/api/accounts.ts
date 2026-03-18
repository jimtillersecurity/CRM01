import api from './axiosClient';
import {
  Account,
  CreateAccount,
  UpdateAccount,
  PaginatedResult,
  QueryParams,
} from '../types';

export const getAccounts = (params?: QueryParams) =>
  api.get<PaginatedResult<Account>>('/api/accounts', { params });

export const getAccount = (id: string) =>
  api.get<Account>(`/api/accounts/${id}`);

export const createAccount = (data: CreateAccount) =>
  api.post<Account>('/api/accounts', data);

export const updateAccount = (id: string, data: UpdateAccount) =>
  api.put<Account>(`/api/accounts/${id}`, data);

export const deleteAccount = (id: string) =>
  api.delete(`/api/accounts/${id}`);

export const bulkDeleteAccounts = (ids: string[]) =>
  api.post('/api/accounts/bulk-delete', { ids });

export const exportAccounts = (params?: QueryParams) =>
  api.get('/api/accounts/export', { params, responseType: 'blob' });
