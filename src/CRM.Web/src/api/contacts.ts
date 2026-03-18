import api from './axiosClient';
import {
  Contact,
  CreateContact,
  UpdateContact,
  PaginatedResult,
  QueryParams,
} from '../types';

export const getContacts = (params?: QueryParams) =>
  api.get<PaginatedResult<Contact>>('/api/contacts', { params });

export const getContact = (id: string) =>
  api.get<Contact>(`/api/contacts/${id}`);

export const createContact = (data: CreateContact) =>
  api.post<Contact>('/api/contacts', data);

export const updateContact = (id: string, data: UpdateContact) =>
  api.put<Contact>(`/api/contacts/${id}`, data);

export const deleteContact = (id: string) =>
  api.delete(`/api/contacts/${id}`);

export const getContactsByAccount = (accountId: string, params?: QueryParams) =>
  api.get<PaginatedResult<Contact>>(`/api/accounts/${accountId}/contacts`, { params });

export const bulkDeleteContacts = (ids: string[]) =>
  api.post('/api/contacts/bulk-delete', { ids });

export const exportContacts = (params?: QueryParams) =>
  api.get('/api/contacts/export', { params, responseType: 'blob' });
