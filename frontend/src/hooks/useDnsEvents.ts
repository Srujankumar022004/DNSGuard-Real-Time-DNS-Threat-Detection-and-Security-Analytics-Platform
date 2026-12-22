
import { useCallback, useEffect, useState } from "react";

import { getDnsEvents } from "../services/api";

import type { DnsEvent } from "../types/events";

export function useDnsEvents(pageSize = 50) {
  const [events, setEvents] = useState<DnsEvent[]>([]);
  const [totalEvents, setTotalEvents] = useState<number>(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  const totalPages = Math.max(
    1,
    Math.ceil(totalEvents / pageSize)
  );

  const refresh = useCallback(() => {
    setRefreshKey((previous) => previous + 1);
  }, []);

  useEffect(() => {
    let active = true;

    const fetchEvents = async () => {
      setLoading(true);
      setError(null);

      try {
        const offset = (page - 1) * pageSize;

        const response = await getDnsEvents(
          pageSize,
          offset
        );

        if (!active) return;

        setEvents(
          Array.isArray(response.events)
            ? response.events
            : []
        );

        setTotalEvents(response.total_events);

        const lastPage = Math.max(
          1,
          Math.ceil(response.total_events / pageSize)
        );

        if (page > lastPage) {
          setPage(lastPage);
        }
      } catch (err) {
        if (!active) return;

        setError(
          err instanceof Error
            ? err.message
            : "Failed to retrieve DNS events"
        );
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    void fetchEvents();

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
    events,
    totalEvents,
    page,
    pageSize,
    totalPages,
    loading,
    error,
    setPage,
    nextPage,
    previousPage,
    refresh,
  };
}

export default useDnsEvents;