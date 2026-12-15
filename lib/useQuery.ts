import { useEffect, useState, useSyncExternalStore } from 'react';

import { getVersion, subscribeVersion } from './tft';

/** Loads data through the shared cache and refetches whenever realtime says so. */
export function useQuery<T>(loader: () => Promise<T>) {
  const version = useSyncExternalStore(
    (cb) => {
      const off = subscribeVersion(cb);
      return () => void off();
    },
    getVersion,
    getVersion,
  );
  const [state, setState] = useState<{ data?: T; error?: Error; loading: boolean }>({ loading: true });

  useEffect(() => {
    let alive = true;
    setState((s) => ({ data: s.data, loading: true }));
    loader()
      .then((data) => alive && setState({ data, loading: false }))
      .catch((error) => alive && setState((s) => ({ data: s.data, error, loading: false })));
    return () => {
      alive = false;
    };
  }, [loader, version]);

  return state;
}
