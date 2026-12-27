import { useSyncExternalStore } from 'react';

// The shared "Add to today" menu. Anything can open it (the + in the phone bar, Quick add in the desktop header).
let state = { open: false };
const listeners = new Set();
const set = (next) => {
  state = next;
  listeners.forEach((listener) => listener());
};

export const openQuickAdd = () => set({ open: true });
export const closeQuickAdd = () => set({ open: false });
export const useQuickAdd = () => useSyncExternalStore((listener) => { listeners.add(listener); return () => listeners.delete(listener); }, () => state);
