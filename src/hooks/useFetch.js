import { useCallback, useEffect, useRef, useState } from 'react';

// Every data screen uses this one hook: { data, loading, error, refetch }.
//  - fn:   function returning a promise
//  - deps: re-fetch when these change
//  - opts: { enabled, pollMs }  (polling is silent and paused while the tab is hidden)
export function useFetch(fn, deps = [], { enabled = true, pollMs = 0 } = {}) {
  const [state, setState] = useState({ data: null, loading: enabled, error: null });
  const [updatedAt, setUpdatedAt] = useState(null);
  const fnRef = useRef(fn);
  fnRef.current = fn;
  const seq = useRef(0);

  const run = useCallback(async (silent = false) => {
    const id = ++seq.current;
    if (!silent) setState((s) => ({ ...s, loading: true, error: null }));
    try {
      const data = await fnRef.current();
      if (id !== seq.current) return;
      setState({ data, loading: false, error: null });
      setUpdatedAt(Date.now());
    } catch (error) {
      if (id !== seq.current || silent) return; // keep old data on a failed background refresh
      setState((s) => ({ ...s, loading: false, error }));
    }
  }, []);

  const depKey = JSON.stringify(deps);

  useEffect(() => {
    if (!enabled) {
      setState({ data: null, loading: false, error: null });
      return undefined;
    }
    run(false);
    return () => {
      seq.current += 1; // ignore late responses
    };
  }, [enabled, depKey, run]);

  useEffect(() => {
    if (!pollMs || !enabled) return undefined;
    const t = setInterval(() => {
      if (!document.hidden) run(true);
    }, pollMs);
    return () => clearInterval(t);
  }, [pollMs, enabled, run]);

  const setData = useCallback(
    (d) => setState((s) => ({ ...s, data: typeof d === 'function' ? d(s.data) : d })),
    []
  );

  return {
    data: state.data,
    // also true until the first response arrives (avoids a one-frame empty-state flash)
    loading: state.loading || (enabled && state.data === null && !state.error),
    error: state.error,
    updatedAt,
    refetch: () => run(false),
    refresh: () => run(true),
    setData,
  };
}
