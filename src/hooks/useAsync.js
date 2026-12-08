import { useEffect, useState } from 'react';

export const DATA_CHANGED = 'nutrisync:data-changed';
export const notifyDataChanged = () => window.dispatchEvent(new Event(DATA_CHANGED));

// Runs an async function when `deps` change. Returns { data, error, loading, reload }.
export function useAsync(fn, deps) {
  const [state, setState] = useState({ data: null, error: null, loading: true });
  const [tick, setTick] = useState(0);

  useEffect(() => {
    let active = true; // ignore results from outdated requests
    setState((s) => ({ ...s, loading: true, error: null }));
    fn()
      .then((data) => active && setState({ data, error: null, loading: false }))
      .catch((error) => active && setState({ data: null, error, loading: false }));
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, tick]);

  // Anything that changes saved data from elsewhere (for example the quick-add water button) sends this event, so
  // every screen that is open re-reads its numbers instead of showing stale ones.
  useEffect(() => {
    const refresh = () => setTick((t) => t + 1);
    window.addEventListener(DATA_CHANGED, refresh);
    return () => window.removeEventListener(DATA_CHANGED, refresh);
  }, []);

  return { ...state, reload: () => setTick((t) => t + 1) };
}
