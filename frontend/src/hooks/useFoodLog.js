import { useSyncExternalStore } from 'react';

// A tiny counter that goes up every time food is added or removed from the quick-add screens. Components that show
// the day's meals or the "log again" list put it in their dependency list, so they refresh by themselves, without
// reloading the whole page (which is what the global data-changed event does).
let version = 0;
const listeners = new Set();

export function bumpFoodLog() {
  version += 1;
  listeners.forEach((notify) => notify());
}

export const useFoodLogVersion = () =>
  useSyncExternalStore((notify) => { listeners.add(notify); return () => listeners.delete(notify); }, () => version, () => 0);
