import api from './axiosClient';
import { SearchResult } from '../types';

export const globalSearch = (query: string, limit?: number) =>
  api.get<SearchResult[]>('/api/search', { params: { q: query, limit: limit || 10 } });
