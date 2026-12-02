import { useCallback, useEffect, useRef, useState } from "react";
import { useOnlineStatus } from "./useOnlineStatus";

// The DATA-FETCHING HOOK. Gives { data, error, loading, refetch } for any async request.
//
//   key       — describes the request (e.g. "drills?sport=Gym&page=2"). The request runs
//               again only when the key changes, so unchanged values never cause a new request.
//               A null key means "do not load anything yet".
//   fetcher   — a function that returns a Promise with the data.
//   keepPreviousData — keep showing the old data while the new data loads (lists/pages).
//
// Stale answers: every request gets a number. When an answer arrives, it is only used if
// it belongs to the LATEST request. So if the user types "sq", then "squat", and the "sq"
// answer arrives last, it is ignored and cannot overwrite the "squat" results.
export function useFetch(key, fetcher, { keepPreviousData = false } = {}) {
  const online = useOnlineStatus();
  const [reloadCount, setReloadCount] = useState(0);
  const [state, setState] = useState({ data: null, error: null, loading: Boolean(key) });
  const latestRequest = useRef(0);

  useEffect(() => {
    if (!key) return;
    const requestId = ++latestRequest.current;
    setState((old) => ({ data: keepPreviousData ? old.data : null, error: null, loading: true }));

    fetcher().then(
      (data) => {
        if (requestId === latestRequest.current) setState({ data, error: null, loading: false });
      },
      (error) => {
        if (requestId === latestRequest.current) setState((old) => ({ data: old.data, error, loading: false }));
      },
    );
    // `fetcher` is not a dependency on purpose: `key` already describes the request.
    // `online` is: when the connection comes back, the data is loaded again.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, online, reloadCount, keepPreviousData]);

  // useCallback: the same function on every render, safe to pass to child components.
  const refetch = useCallback(() => setReloadCount((count) => count + 1), []);

  return { ...state, refetch };
}
