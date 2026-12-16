import { create } from "zustand";

interface UiState {
  search: string;
  activeTag: string | null;
  page: number;
  setSearch: (search: string) => void;
  setActiveTag: (tag: string | null) => void;
  setPage: (page: number) => void;
  resetFilters: () => void;
}

export const useUiStore = create<UiState>((set) => ({
  search: "",
  activeTag: null,
  page: 1,
  setSearch: (search) => set({ search, page: 1 }),
  setActiveTag: (activeTag) => set({ activeTag, page: 1 }),
  setPage: (page) => set({ page }),
  resetFilters: () => set({ search: "", activeTag: null, page: 1 }),
}));