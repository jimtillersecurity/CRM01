import api from './axiosClient';
import {
  User,
  SalesStage,
  CustomField,
  PicklistOption,
  SystemSetting,
  AuditLogEntry,
  PaginatedResult,
  QueryParams,
} from '../types';

// Users
export const getUsers = (params?: QueryParams) =>
  api.get<PaginatedResult<User>>('/api/admin/users', { params });

export const getUser = (id: string) =>
  api.get<User>(`/api/admin/users/${id}`);

export const updateUser = (id: string, data: Partial<User>) =>
  api.put<User>(`/api/admin/users/${id}`, data);

export const deactivateUser = (id: string) =>
  api.patch(`/api/admin/users/${id}/deactivate`);

// Sales Stages
export const getSalesStages = () =>
  api.get<SalesStage[]>('/api/admin/sales-stages');

export const createSalesStage = (data: Partial<SalesStage>) =>
  api.post<SalesStage>('/api/admin/sales-stages', data);

export const updateSalesStage = (id: string, data: Partial<SalesStage>) =>
  api.put<SalesStage>(`/api/admin/sales-stages/${id}`, data);

export const deleteSalesStage = (id: string) =>
  api.delete(`/api/admin/sales-stages/${id}`);

export const reorderSalesStages = (stageIds: string[]) =>
  api.post('/api/admin/sales-stages/reorder', { stageIds });

// Custom Fields
export const getCustomFields = (params?: QueryParams) =>
  api.get<CustomField[]>('/api/admin/custom-fields', { params });

export const createCustomField = (data: Partial<CustomField>) =>
  api.post<CustomField>('/api/admin/custom-fields', data);

export const updateCustomField = (id: string, data: Partial<CustomField>) =>
  api.put<CustomField>(`/api/admin/custom-fields/${id}`, data);

export const deleteCustomField = (id: string) =>
  api.delete(`/api/admin/custom-fields/${id}`);

// Picklists
export const getPicklistOptions = (listName: string) =>
  api.get<PicklistOption[]>(`/api/admin/picklists/${listName}`);

export const createPicklistOption = (data: Partial<PicklistOption>) =>
  api.post<PicklistOption>('/api/admin/picklists', data);

export const updatePicklistOption = (id: string, data: Partial<PicklistOption>) =>
  api.put<PicklistOption>(`/api/admin/picklists/${id}`, data);

export const deletePicklistOption = (id: string) =>
  api.delete(`/api/admin/picklists/${id}`);

// System Settings
export const getSystemSettings = () =>
  api.get<SystemSetting[]>('/api/admin/settings');

export const updateSystemSetting = (key: string, value: string) =>
  api.put(`/api/admin/settings/${key}`, { value });

// Audit Logs
export const getAuditLogs = (params?: QueryParams) =>
  api.get<PaginatedResult<AuditLogEntry>>('/api/admin/audit-logs', { params });
