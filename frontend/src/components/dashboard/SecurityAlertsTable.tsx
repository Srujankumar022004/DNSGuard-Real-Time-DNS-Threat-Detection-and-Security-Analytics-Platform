
import { useMemo, useState } from "react";

import {
  ShieldAlert,
  Search,
  RefreshCw,
  Eye,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

import {
  useSecurityAlerts,
} from "../../hooks/useSecurityAlerts";

import type {
  SecurityAlert,
} from "../../types/alerts";

import DnsEventDetails from "./DnsEventDetails";

const riskColors: Record<string, string> = {
  NORMAL: "bg-green-500/10 text-green-400",
  LOW: "bg-blue-500/10 text-blue-400",
  MEDIUM: "bg-yellow-500/10 text-yellow-400",
  HIGH: "bg-orange-500/10 text-orange-400",
  CRITICAL: "bg-red-500/10 text-red-400",
};

function getDetectionRules(value: unknown): string[] {
  let parsed: unknown = value;

  if (typeof value === "string") {
    try {
      parsed = JSON.parse(value);
    } catch {
      return value.trim() ? [value] : [];
    }
  }

  if (!Array.isArray(parsed)) {
    return [];
  }

  return Array.from(
    new Set(
      parsed.map((item: unknown) => {
        if (typeof item === "object" && item !== null) {
          const finding = item as Record<string, unknown>;

          return String(
            finding.rule ?? "UNKNOWN_RULE"
          );
        }

        return String(item);
      })
    )
  );
}

export default function SecurityAlertsTable() {
  const {
    alerts,
    totalAlerts,
    page,
    totalPages,
    loading,
    error,
    nextPage,
    previousPage,
    refresh,
  } = useSecurityAlerts(10);

  const [search, setSearch] = useState("");

  const [riskFilter, setRiskFilter] =
    useState("ALL");

  const [selectedAlert, setSelectedAlert] =
    useState<SecurityAlert | null>(null);

  const filteredAlerts = useMemo(() => {
    const query = search.trim().toLowerCase();

    return alerts.filter((alert) => {
      const searchable = [
        alert.domain,
        alert.client,
        alert.server,
        alert.source_ip,
        alert.destination_ip,
        alert.reasons,
        alert.alerts,
        alert.id,
      ]
        .map((value) => String(value ?? ""))
        .join(" ")
        .toLowerCase();

      const matchesSearch =
        searchable.includes(query);

      const matchesRisk =
        riskFilter === "ALL" ||
        String(alert.risk_level).toUpperCase() ===
          riskFilter;

      return matchesSearch && matchesRisk;
    });
  }, [alerts, search, riskFilter]);

  return (
    <section className="rounded-2xl border border-slate-800 bg-slate-900 p-5 text-slate-100">

      {/* Header */}

      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">

        <div className="flex items-center gap-3">

          <div className="rounded-xl bg-red-500/10 p-3">
            <ShieldAlert className="h-6 w-6 text-red-400" />
          </div>

          <div>
            <h2 className="text-xl font-semibold">
              Security Alerts Explorer
            </h2>

            <p className="mt-1 text-sm text-slate-400">
              Investigate individual DNS security alerts
            </p>
          </div>

        </div>

        <button
          type="button"
          onClick={refresh}
          disabled={loading}
          className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm hover:bg-blue-700 disabled:opacity-50"
        >
          <RefreshCw
            className={`h-4 w-4 ${
              loading ? "animate-spin" : ""
            }`}
          />

          {loading ? "Refreshing..." : "Refresh"}
        </button>

      </div>

      {/* Alert Statistics */}

      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">

        <div className="rounded-xl border border-slate-800 bg-slate-950 p-4">
          <p className="text-sm text-slate-400">
            Total Security Alerts
          </p>

          <p className="mt-2 text-3xl font-bold text-red-400">
            {totalAlerts.toLocaleString()}
          </p>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-950 p-4">
          <p className="text-sm text-slate-400">
            Alerts on Current Page
          </p>

          <p className="mt-2 text-3xl font-bold text-blue-400">
            {alerts.length}
          </p>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-950 p-4">
          <p className="text-sm text-slate-400">
            Matching Alerts
          </p>

          <p className="mt-2 text-3xl font-bold text-yellow-400">
            {filteredAlerts.length}
          </p>
        </div>

      </div>

      {/* Search and Filters */}

      <div className="mb-4 flex flex-wrap gap-3">

        <div className="relative min-w-48 flex-1">

          <Search className="absolute left-3 top-3 h-4 w-4 text-slate-500" />

          <input
            type="search"
            aria-label="Search security alerts"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search domain, IP or detection rule..."
            className="w-full rounded-lg border border-slate-700 bg-slate-950 py-2 pl-10 pr-4 text-sm outline-none focus:border-blue-500"
          />

        </div>

        <select
          aria-label="Filter by risk level"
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

      <p className="mb-4 text-xs text-slate-500">
        Search and filters apply to the current page.
      </p>

      {/* Error Message */}

      {error && (
        <div
          role="alert"
          className="mb-4 rounded-lg border border-red-900 bg-red-500/10 p-4 text-sm text-red-400"
        >
          {error}
        </div>
      )}

      {/* Alerts Table */}

      <div className="overflow-x-auto">

        <table className="w-full text-left text-sm">

          <thead className="border-b border-slate-700 text-slate-400">

            <tr>
              {[
                "Alert ID",
                "Timestamp",
                "Domain",
                "DNS Server",
                "Detection Rules",
                "Threat Score",
                "Risk Level",
                "Action",
              ].map((heading) => (
                <th
                  key={heading}
                  className="whitespace-nowrap px-3 py-4 font-medium"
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
                  className="py-12 text-center text-slate-400"
                >
                  Loading security alerts...
                </td>
              </tr>

            ) : filteredAlerts.length === 0 ? (

              <tr>
                <td
                  colSpan={8}
                  className="py-12 text-center text-slate-400"
                >
                  No matching security alerts found.
                </td>
              </tr>

            ) : (

              filteredAlerts.map((alert) => {
                const risk = String(
                  alert.risk_level ?? "UNKNOWN"
                ).toUpperCase();

                const rules = Array.from(
                  new Set([
                    ...getDetectionRules(alert.alerts),
                    ...getDetectionRules(alert.reasons),
                  ])
                );

                return (

                  <tr
                    key={alert.id}
                    className="border-b border-slate-800 hover:bg-slate-800/40"
                  >

                    <td className="whitespace-nowrap px-3 py-4 text-slate-400">
                      #{alert.id}
                    </td>

                    <td className="whitespace-nowrap px-3 py-4 text-xs text-slate-300">
                      {new Date(
                        alert.timestamp
                      ).toLocaleString()}
                    </td>

                    <td className="min-w-40 break-all px-3 py-4 font-medium text-blue-400">
                      {alert.domain || "-"}
                    </td>

                    <td className="whitespace-nowrap px-3 py-4">
                      {alert.server || "-"}
                    </td>

                    <td className="min-w-48 px-3 py-4">

                      <div className="flex flex-wrap gap-2">

                        {rules.length ? (
                          rules.map((rule) => (
                            <span
                              key={rule}
                              className="break-all rounded-md bg-slate-800 px-2 py-1 text-xs text-slate-300"
                            >
                              {rule}
                            </span>
                          ))
                        ) : (
                          <span className="text-slate-500">
                            No rule recorded
                          </span>
                        )}

                      </div>

                    </td>

                    <td className="whitespace-nowrap px-3 py-4">

                      <span className="font-semibold text-yellow-400">
                        {alert.threat_score ?? "-"}
                      </span>

                      {alert.threat_score !== null && (
                        <span className="text-xs text-slate-500">
                          {" "}/ 100
                        </span>
                      )}

                    </td>

                    <td className="whitespace-nowrap px-3 py-4">

                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          riskColors[risk] ??
                          "bg-slate-700 text-slate-300"
                        }`}
                      >
                        {risk}
                      </span>

                    </td>

                    <td className="px-3 py-4">

                      <button
                        type="button"
                        onClick={() =>
                          setSelectedAlert(alert)
                        }
                        className="flex items-center gap-2 whitespace-nowrap rounded-lg bg-blue-500/10 px-3 py-2 text-xs font-medium text-blue-400 hover:bg-blue-500/20"
                      >
                        <Eye className="h-4 w-4" />
                        Investigate
                      </button>

                    </td>

                  </tr>

                );
              })

            )}

          </tbody>

        </table>

      </div>

      {/* Pagination */}

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">

        <p className="text-sm text-slate-400">
          Page {page} of {totalPages} |{" "}
          {filteredAlerts.length} matching alerts
        </p>

        <div className="flex gap-2">

          <button
            type="button"
            onClick={previousPage}
            disabled={page <= 1 || loading}
            className="flex items-center gap-1 rounded-lg border border-slate-700 px-4 py-2 text-sm hover:bg-slate-800 disabled:opacity-40"
          >
            <ChevronLeft className="h-4 w-4" />
            Previous
          </button>

          <button
            type="button"
            onClick={nextPage}
            disabled={page >= totalPages || loading}
            className="flex items-center gap-1 rounded-lg border border-slate-700 px-4 py-2 text-sm hover:bg-slate-800 disabled:opacity-40"
          >
            Next
            <ChevronRight className="h-4 w-4" />
          </button>

        </div>

      </div>

      {/* Investigation Panel */}

      {selectedAlert && (
        <DnsEventDetails
          event={selectedAlert}
          onClose={() => setSelectedAlert(null)}
        />
      )}

      <div className="mt-6 border-t border-slate-800 pt-4 text-center text-xs text-slate-500">
        DNSGuard AI 2027 | Security Alert Investigation
      </div>

    </section>
  );
}
