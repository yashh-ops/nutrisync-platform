// The user's LOCAL calendar date as YYYY-MM-DD (not UTC), so "today" matches their wall clock.
export function localDateKey(date = new Date()) {
  const pad = (n) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

const parseKey = (dateKey) => {
  const [year, month, day] = dateKey.split('-').map(Number);
  return new Date(year, month - 1, day);
};

export const isDateKey = (text) => typeof text === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(text) && !Number.isNaN(parseKey(text).getTime());

export const addDays = (dateKey, days) => {
  const date = parseKey(dateKey);
  date.setDate(date.getDate() + days);
  return localDateKey(date);
};

// "Today", "Yesterday", "Tomorrow", or e.g. "Tue, 10 Mar 2026".
export function formatDayLabel(dateKey) {
  const today = localDateKey();
  if (dateKey === today) return 'Today';
  if (dateKey === addDays(today, -1)) return 'Yesterday';
  if (dateKey === addDays(today, 1)) return 'Tomorrow';
  return parseKey(dateKey).toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
}

// Move a week or month view one step. For months the result is the 1st of the neighbouring month.
export function shiftPeriod(dateKey, period, direction) {
  if (period === 'week') return addDays(dateKey, 7 * direction);
  const [year, month] = dateKey.split('-').map(Number);
  return localDateKey(new Date(year, month - 1 + direction, 1));
}

export const formatShortDate = (dateKey) => parseKey(dateKey).toLocaleDateString(undefined, { day: 'numeric', month: 'short' });
export const formatMonth = (dateKey) => parseKey(dateKey).toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
export const weekdayInitial = (dateKey) => parseKey(dateKey).toLocaleDateString(undefined, { weekday: 'short' });
