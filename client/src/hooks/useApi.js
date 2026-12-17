import { useCallback, useEffect, useState } from 'react';

/**
 * Loads data and keeps the previous result on screen while the next one loads.
 * `load` must be memoised with useCallback. It runs again whenever it changes.
 */
export function useApi(load) {
  const [state, setState] = useState({ data: null, error: null, loading: true });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let ignore = false; // set once a newer request has replaced this one
    setState((previous) => ({ ...previous, error: null, loading: true }));
    load()
      .then((data) => !ignore && setState({ data, error: null, loading: false }))
      .catch((error) => !ignore && setState({ data: null, error, loading: false }));
    return () => {
      ignore = true;
    };
  }, [load, attempt]);

  const reload = useCallback(() => setAttempt((count) => count + 1), []);
  return { ...state, reload };
}
