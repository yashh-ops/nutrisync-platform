import { useAsync } from './useAsync.js';
import { getPublicSettings } from '../services/settingsService.js';

// Returns { settings, loading }. If the request fails, `settings` is null and the app behaves as if everything is open
// (the server enforces the real rules either way).
export function usePublicSettings() {
  const { data, loading } = useAsync(getPublicSettings, []);
  return { settings: data, loading };
}
