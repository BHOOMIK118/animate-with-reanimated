import { create } from 'zustand';

interface FavouritesState {
  liked: Set<string>;
  toggle: (id: string) => void;
  isLiked: (id: string) => boolean;
}

export const useFavouritesStore = create<FavouritesState>((set, get) => ({
  liked: new Set(),
  toggle: (id) =>
    set((state) => {
      const next = new Set(state.liked);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return { liked: next };
    }),
  isLiked: (id) => get().liked.has(id),
}));
