
import {
  useState,
  useEffect,
  useCallback,
  useRef,
} from "react";

import { getOverview } from "../services/api";

import type {
  AnalyticsOverview,
} from "../types/analytics";

export function useAnalytics(interval = 5000) {
  const [data, setData] =
    useState<AnalyticsOverview | null>(null);

  const [loading, setLoading] = useState(true);

  const [error, setError] =
    useState<string | null>(null);

  const [lastUpdated, setLastUpdated] =
    useState<Date | null>(null);

  const inFlight = useRef(false);
  const mounted = useRef(false);

  const refresh = useCallback(async () => {
    if (!mounted.current || inFlight.current) {
      return;
    }

    inFlight.current = true;

    try {
      const result = await getOverview();

      if (!mounted.current) return;

      setData(result);
      setError(null);
      setLastUpdated(new Date());

    } catch (err) {
      if (!mounted.current) return;

      setError(
        err instanceof Error
          ? err.message
          : "Failed to fetch analytics"
      );

    } finally {
      inFlight.current = false;

      if (mounted.current) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    mounted.current = true;

    const initialTimer = window.setTimeout(() => {
      void refresh();
    }, 0);

    const pollingTimer = window.setInterval(() => {
      void refresh();
    }, interval);

    return () => {
      mounted.current = false;

      window.clearTimeout(initialTimer);
      window.clearInterval(pollingTimer);
    };
  }, [refresh, interval]);

  return {
    data,
    loading,
    error,
    lastUpdated,
    refresh,
  };
}

export default useAnalytics;