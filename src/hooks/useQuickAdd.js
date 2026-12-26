import { useSyncExternalStore } from 'react';

// One shared "Add to today" sheet for the whole app. Anything can open it: the + in the bottom bar, "Quick add" in the
// top bar, the Add food tile on the dashboard, the + beside a meal. `meal` preselects the meal; `focus: 'food'` puts the
// cursor in the food search straight away.
let state = { open: false, meal: null, focus: null };
const listeners = new Set();
const set = (next) => {
  state = next;
  listeners.forEach((listener) => listener());
};

export const openQuickAdd = ({ meal = null, focus = null } = {}) => set({ open: true, meal, focus });
export const closeQuickAdd = () => set({ ...state, open: false });
export const useQuickAdd = () => useSyncExternalStore((listener) => { listeners.add(listener); return () => listeners.delete(listener); }, () => state);
