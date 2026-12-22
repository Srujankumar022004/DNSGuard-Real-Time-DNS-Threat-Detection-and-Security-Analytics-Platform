
import {
  useCallback,
  useEffect,
  useState,
} from "react";

import { getSecurityAlerts } from "../services/api";

import type {
  SecurityAlert,
} from "../types/alerts";

export function useSecurityAlerts(pageSize = 10) {
  const [alerts, setAlerts] =
    useState<SecurityAlert[]>([]);

  const [totalAlerts, setTotalAlerts] = useState(0);

  const [page, setPage] = useState(1);

  const [loading, setLoading] = useState(true);

  const [error, setError] =
    useState<string | null>(null);

  const [refreshKey, setRefreshKey] = useState(0);

  const totalPages = Math.max(
    1,
    Math.ceil(totalAlerts / pageSize)
  );

  const refresh = useCallback(() => {
    setRefreshKey((previous) => previous + 1);
  }, []);

  useEffect(() => {
    let active = true;

    const fetchAlerts = async () => {
      setLoading(true);
      setError(null);

      try {
        const offset = (page - 1) * pageSize;

        const response = await getSecurityAlerts(
          pageSize,
          offset
        );

        if (!active) return;

        setAlerts(response.alerts);

        setTotalAlerts(response.total_alerts);

        const lastPage = Math.max(
          1,
          Math.ceil(response.total_alerts / pageSize)
        );

        if (page > lastPage) {
          setPage(lastPage);
        }
      } catch (err) {
        if (!active) return;

        setError(
          err instanceof Error
            ? err.message
            : "Failed to retrieve security alerts"
        );
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    void fetchAlerts();

    return () => {
      active = false;
    };
  }, [page, pageSize, refreshKey]);

  const nextPage = () => {
    setPage((previous) =>
      Math.min(previous + 1, totalPages)
    );
  };

  const previousPage = () => {
    setPage((previous) =>
      Math.max(previous - 1, 1)
    );
  };

  return {
    alerts,
    totalAlerts,
    page,
    pageSize,
    totalPages,
    loading,
    error,
    nextPage,
    previousPage,
    refresh,
  };
}

export default useSecurityAlerts;
