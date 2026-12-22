
import { useMemo, useState } from "react";
import { useDnsEvents } from "../../hooks/useDnsEvents";
import type { DnsEvent } from "../../types/events";
import DnsEventDetails from "./DnsEventDetails";

const riskColors: Record<string, string> = {
  NORMAL: "bg-green-500/10 text-green-400",
  LOW: "bg-blue-500/10 text-blue-400",
  MEDIUM: "bg-yellow-500/10 text-yellow-400",
  HIGH: "bg-orange-500/10 text-orange-400",
  CRITICAL: "bg-red-500/10 text-red-400",
};

export default function DnsEventsTable() {
  const {
    events,
    totalEvents,
    page,
    totalPages,
    loading,
    error,
    nextPage,
    previousPage,
    refresh,
  } = useDnsEvents(50);

  const [search, setSearch] = useState("");
  const [riskFilter, setRiskFilter] = useState("ALL");
  const [selectedEvent, setSelectedEvent] =
    useState<DnsEvent | null>(null);

  const filteredEvents = useMemo(() => {
    const query = search.trim().toLowerCase();

    return events.filter((event) => {
      const searchable = [
        event.domain,
        event.client,
        event.server,
        event.source_ip,
        event.destination_ip,
        event.answers,
      ]
        .map((value) => String(value ?? ""))
        .join(" ")
        .toLowerCase();

      const matchesSearch = searchable.includes(query);

      const matchesRisk =
        riskFilter === "ALL" ||
        String(event.risk_level).toUpperCase() ===
          riskFilter;

      return matchesSearch && matchesRisk;
    });
  }, [events, search, riskFilter]);

  return (
    <section className="rounded-xl border border-slate-800 bg-slate-900 p-5 text-slate-100">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold">
            DNS Traffic Explorer
          </h2>

          <p className="mt-1 text-sm text-slate-400">
            {totalEvents?.toLocaleString() ?? "-"} recorded DNS events
          </p>
        </div>

        <button
          onClick={refresh}
          disabled={loading}
          className="rounded-lg bg-blue-600 px-4 py-2 text-sm hover:bg-blue-700 disabled:opacity-50"
        >
          {loading ? "Refreshing..." : "Refresh"}
        </button>
      </div>

      <div className="mb-4 flex flex-wrap gap-3">
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search domain or IP address..."
          className="min-w-48 flex-1 rounded-lg border border-slate-700 bg-slate-950 px-4 py-2 text-sm outline-none focus:border-blue-500"
        />

        <select
          value={riskFilter}
          onChange={(e) => setRiskFilter(e.target.value)}
          className="rounded-lg border border-slate-700 bg-slate-950 px-4 py-2 text-sm"
        >
          <option value="ALL">All Risk Levels</option>
          <option value="NORMAL">Normal</option>
          <option value="LOW">Low</option>
          <option value="MEDIUM">Medium</option>
          <option value="HIGH">High</option>
          <option value="CRITICAL">Critical</option>
        </select>
      </div>

      <p className="mb-4 text-xs text-slate-400">
        Search and filters apply to the current page.
      </p>

      {error && (
        <div className="mb-4 rounded-lg bg-red-500/10 p-4 text-red-400">
          {error}
        </div>
      )}

      <div className="overflow-x-auto">
        <table className="w-full whitespace-nowrap text-left text-sm">
          <thead className="border-b border-slate-700 text-slate-400">
            <tr>
              {[
                "Timestamp",
                "Domain",
                "Type",
                "Client IP",
                "DNS Server",
                "Threat Score",
                "Risk Level",
                "Action",
              ].map((heading) => (
                <th
                  key={heading}
                  className="px-3 py-3 font-medium"
                >
                  {heading}
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td
                  colSpan={8}
                  className="py-10 text-center text-slate-400"
                >
                  Loading DNS events...
                </td>
              </tr>
            ) : filteredEvents.length === 0 ? (
              <tr>
                <td
                  colSpan={8}
                  className="py-10 text-center text-slate-400"
                >
                  No matching DNS events found.
                </td>
              </tr>
            ) : (
              filteredEvents.map((event) => {
                const risk = String(
                  event.risk_level ?? "UNKNOWN"
                ).toUpperCase();

                return (
                  <tr
                    key={event.id}
                    className="border-b border-slate-800 hover:bg-slate-800/50"
                  >
                    <td className="px-3 py-3 text-xs">
                      {new Date(
                        event.timestamp
                      ).toLocaleString()}
                    </td>

                    <td className="px-3 py-3 font-medium text-blue-400">
                      {event.domain || "-"}
                    </td>

                    <td className="px-3 py-3">
                      {event.packet_type || event.event}
                    </td>

                    <td className="px-3 py-3">
                      {event.client || "-"}
                    </td>

                    <td className="px-3 py-3">
                      {event.server || "-"}
                    </td>

                    <td className="px-3 py-3">
                      {event.threat_score ?? "-"}
                    </td>

                    <td className="px-3 py-3">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-medium ${
                          riskColors[risk] ??
                          "bg-slate-700 text-slate-300"
                        }`}
                      >
                        {risk}
                      </span>
                    </td>

                    <td className="px-3 py-3">
                      <button
                        onClick={() =>
                          setSelectedEvent(event)
                        }
                        className="text-blue-400 hover:underline"
                      >
                        View
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-slate-400">
          Page {page} of {totalPages} |{" "}
          {filteredEvents.length} matching records
        </p>

        <div className="flex gap-2">
          <button
            onClick={previousPage}
            disabled={page === 1 || loading}
            className="rounded-lg border border-slate-700 px-4 py-2 text-sm disabled:opacity-40"
          >
            Previous
          </button>

          <button
            onClick={nextPage}
            disabled={page >= totalPages || loading}
            className="rounded-lg border border-slate-700 px-4 py-2 text-sm disabled:opacity-40"
          >
            Next
          </button>
        </div>
      </div>

      {selectedEvent && (
        <DnsEventDetails
          event={selectedEvent}
          onClose={() => setSelectedEvent(null)}
          />
      )}
      </section>
  );
}