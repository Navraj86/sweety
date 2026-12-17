import { useCallback, useEffect, useRef, useState } from 'react';

// The last answer to every query, so a page that was open before is back at once.
const answers = new Map();

/** Forgets everything. Call it when the user changes. */
export const clearAnswers = () => answers.clear();

/** Fetches something the user is likely to open next. A failure can wait until then. */
export function prefetch({ key, load }) {
  if (answers.has(key)) return;
  load().then(
    (data) => answers.set(key, data),
    () => {},
  );
}

/**
 * Loads one of the queries in lib/queries.js. A known answer shows immediately and is
 * refreshed. Otherwise the previous result stays on screen until the new one arrives.
 */
export function useApi(query) {
  const { key } = query;
  const latest = useRef(query);
  latest.current = query;

  const [state, setState] = useState({ data: answers.get(key) ?? null, error: null, loading: true });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let ignore = false; // set once a newer request has replaced this one
    setState(({ data }) => ({ data: answers.get(key) ?? data, error: null, loading: true }));
    latest.current
      .load()
      .then((data) => {
        if (ignore) return;
        answers.set(key, data);
        setState({ data, error: null, loading: false });
      })
      .catch((error) => !ignore && setState({ data: null, error, loading: false }));
    return () => {
      ignore = true;
    };
  }, [key, attempt]);

  const reload = useCallback(() => setAttempt((count) => count + 1), []);
  return { ...state, reload };
}
