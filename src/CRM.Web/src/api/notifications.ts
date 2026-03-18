import api from './axiosClient';
import { Notification, PaginatedResult, QueryParams } from '../types';

export const getNotifications = (params?: QueryParams) =>
  api.get<PaginatedResult<Notification>>('/api/notifications', { params });

export const getUnreadCount = () =>
  api.get<{ count: number }>('/api/notifications/unread-count');

export const markAsRead = (id: string) =>
  api.patch(`/api/notifications/${id}/read`);

export const markAllAsRead = () =>
  api.patch('/api/notifications/read-all');

export const deleteNotification = (id: string) =>
  api.delete(`/api/notifications/${id}`);
