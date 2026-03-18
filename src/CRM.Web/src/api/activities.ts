import api from './axiosClient';
import {
  Activity,
  CreateActivity,
  PaginatedResult,
  QueryParams,
  EntityType,
} from '../types';

export const getActivities = (params?: QueryParams) =>
  api.get<PaginatedResult<Activity>>('/api/activities', { params });

export const getActivity = (id: string) =>
  api.get<Activity>(`/api/activities/${id}`);

export const createActivity = (data: CreateActivity) =>
  api.post<Activity>('/api/activities', data);

export const updateActivity = (id: string, data: Partial<CreateActivity>) =>
  api.put<Activity>(`/api/activities/${id}`, data);

export const deleteActivity = (id: string) =>
  api.delete(`/api/activities/${id}`);

export const getActivitiesByEntity = (entityType: EntityType, entityId: string, params?: QueryParams) =>
  api.get<PaginatedResult<Activity>>(`/api/activities/entity/${entityType}/${entityId}`, { params });

export const completeActivity = (id: string) =>
  api.patch(`/api/activities/${id}/complete`);
