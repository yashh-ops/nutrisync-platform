import { useAsync } from './useAsync.js';
import { getPublicContent } from '../services/settingsService.js';

// Returns { content, loading }. If the request fails, `content` is null and the landing page simply shows its built-in
// text; managed content is an extra, never a requirement.
export function usePublicContent() {
  const { data, loading } = useAsync(getPublicContent, []);
  return { content: data, loading };
}
