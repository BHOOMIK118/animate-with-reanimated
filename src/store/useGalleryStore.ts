import { create } from 'zustand';

export type GalleryCategory = 'All' | 'Reanimated' | 'Skia' | 'Gestures' | 'Shaders';

interface GalleryState {
  activeCategory: GalleryCategory;
  searchQuery: string;
  setActiveCategory: (category: GalleryCategory) => void;
  setSearchQuery: (query: string) => void;
}

export const useGalleryStore = create<GalleryState>((set) => ({
  activeCategory: 'All',
  searchQuery: '',
  setActiveCategory: (category) => set({ activeCategory: category }),
  setSearchQuery: (query) => set({ searchQuery: query }),
}));
