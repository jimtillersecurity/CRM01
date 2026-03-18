import { create } from 'zustand';

interface FilterState {
  dateRange: { start: string | null; end: string | null };
  selectedUserId: string | null;
  selectedTeamId: string | null;
  searchQuery: string;
  setDateRange: (start: string | null, end: string | null) => void;
  setSelectedUserId: (userId: string | null) => void;
  setSelectedTeamId: (teamId: string | null) => void;
  setSearchQuery: (query: string) => void;
  resetFilters: () => void;
}

const initialState = {
  dateRange: { start: null as string | null, end: null as string | null },
  selectedUserId: null as string | null,
  selectedTeamId: null as string | null,
  searchQuery: '',
};

export const useFilterStore = create<FilterState>((set) => ({
  ...initialState,
  setDateRange: (start, end) => set({ dateRange: { start, end } }),
  setSelectedUserId: (selectedUserId) => set({ selectedUserId }),
  setSelectedTeamId: (selectedTeamId) => set({ selectedTeamId }),
  setSearchQuery: (searchQuery) => set({ searchQuery }),
  resetFilters: () => set(initialState),
}));
