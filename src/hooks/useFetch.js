import { useCallback, useEffect, useRef, useState } from "react";
import { errorMessage } from "../utils/helpers";

/**
 * useFetch(fetcher, deps) — runs fetcher on mount / when deps change.
 * Pass `skip: true` to hold the request (e.g. until a webinar is selected).
 */
export default function useFetch(fetcher, deps = [], { skip = false, initial = null } = {}) {
  const [data, setData] = useState(initial);
  const [loading, setLoading] = useState(!skip);
  const [error, setError] = useState("");
  const fetcherRef = useRef(fetcher);
  fetcherRef.current = fetcher;

  const run = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      setData(await fetcherRef.current());
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (skip) {
      setLoading(false);
      return;
    }
    run();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [skip, ...deps]);

  return { data, setData, loading, error, refetch: run };
}
