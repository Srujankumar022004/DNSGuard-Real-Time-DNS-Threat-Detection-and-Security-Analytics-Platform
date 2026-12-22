import { useOutletContext } from "react-router-dom";

import {
  Activity,
  ArrowUpRight,
  ArrowDownLeft,
  Globe,
  Network,
} from "lucide-react";

import MetricCard from "../components/dashboard/MetricCard";
import TrafficChart from "../components/dashboard/TrafficChart";
import DnsEventsTable from "../components/dashboard/DnsEventsTable";

import type { AnalyticsOverview } from "../types/analytics";

interface TrafficContext {
  data: AnalyticsOverview | null;
  loading: boolean;
  error: string | null;
}

export default function Traffic() {
  const { data, loading, error } =
    useOutletContext<TrafficContext>();

  const totalEvents = data?.total_events ?? 0;
  const totalQueries = data?.total_queries ?? 0;
  const totalResponses = data?.total_responses ?? 0;

  const responseRatio =
    totalQueries > 0
      ? (totalResponses / totalQueries) * 100
      : 0;

  const queryPercentage =
    totalEvents > 0
      ? (totalQueries / totalEvents) * 100
      : 0;

  const responsePercentage =
    totalEvents > 0
      ? (totalResponses / totalEvents) * 100
      : 0;

  return (
    <div className="space-y-6">

      {/* Page Header */}

      <div className="flex items-center gap-4">

        <div className="rounded-xl bg-cyan-500/10 p-3">
          <Network className="h-7 w-7 text-cyan-400" />
        </div>

        <div>
          <h1 className="text-3xl font-bold text-white">
            DNS Traffic Monitoring
          </h1>

          <p className="mt-1 text-sm text-slate-400">
            Monitor DNS queries, responses and
            network activity
          </p>
        </div>

      </div>

      {/* Loading State */}

      {loading && !data && (
        <div className="rounded-xl border border-cyan-900 bg-cyan-950/30 p-4 text-cyan-400">
          Loading DNS traffic statistics...
        </div>
      )}

      {/* Error State */}

      {error && (
        <div className="rounded-xl border border-red-900 bg-red-950/30 p-4 text-red-400">
          {error}
        </div>
      )}

      {/* Traffic Metrics */}

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">

        <MetricCard
          title="Total DNS Events"
          value={data?.total_events ?? "—"}
          icon={Activity}
          color="text-cyan-400"
          description="Total captured DNS events"
        />

        <MetricCard
          title="DNS Queries"
          value={data?.total_queries ?? "—"}
          icon={ArrowUpRight}
          color="text-blue-400"
          description="Outgoing DNS requests"
        />

        <MetricCard
          title="DNS Responses"
          value={data?.total_responses ?? "—"}
          icon={ArrowDownLeft}
          color="text-purple-400"
          description="Incoming DNS responses"
        />

        <MetricCard
          title="Unique Domains"
          value={data?.unique_domains ?? "—"}
          icon={Globe}
          color="text-green-400"
          description="Distinct observed domains"
        />

      </div>

      {/* Traffic Chart */}

      <TrafficChart data={data} />

      {/* Traffic Analysis */}

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">

        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">

          <h2 className="text-lg font-semibold text-white">
            DNS Traffic Distribution
          </h2>

          <div className="mt-6 space-y-6">

            <div>

              <div className="mb-2 flex justify-between text-sm">

                <span className="text-slate-400">
                  DNS Queries
                </span>

                <span className="font-semibold text-blue-400">
                  {data
                    ? `${queryPercentage.toFixed(2)}%`
                    : "—"}
                </span>

              </div>

              <div className="h-3 overflow-hidden rounded-full bg-slate-800">

                <div
                  className="h-full rounded-full bg-blue-500 transition-all duration-500"
                  style={{
                    width: `${Math.min(queryPercentage, 100)}%`,
                  }}
                />

              </div>

            </div>

            <div>

              <div className="mb-2 flex justify-between text-sm">

                <span className="text-slate-400">
                  DNS Responses
                </span>

                <span className="font-semibold text-purple-400">
                  {data
                    ? `${responsePercentage.toFixed(2)}%`
                    : "—"}
                </span>

              </div>

              <div className="h-3 overflow-hidden rounded-full bg-slate-800">

                <div
                  className="h-full rounded-full bg-purple-500 transition-all duration-500"
                  style={{
                    width: `${Math.min(responsePercentage, 100)}%`,
                  }}
                />

              </div>

            </div>

          </div>

        </div>

        {/* Response Ratio */}

        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">

          <h2 className="text-lg font-semibold text-white">
            Response-to-Query Ratio
          </h2>

          <div className="mt-6">

            <p className="text-4xl font-bold text-cyan-400">

              {data && totalQueries > 0
                ? `${responseRatio.toFixed(2)}%`
                : "—"}

            </p>

            <p className="mt-3 text-sm text-slate-400">
              Observed DNS responses relative to
              captured DNS queries.
            </p>

            <div className="mt-5 h-3 overflow-hidden rounded-full bg-slate-800">

              <div
                className="h-full rounded-full bg-cyan-500 transition-all duration-500"
                style={{
                  width: `${Math.min(responseRatio, 100)}%`,
                }}
              />

            </div>

            <p className="mt-4 text-xs text-slate-500">
              This ratio does not represent verified
              DNS resolution success.
            </p>

          </div>

        </div>

      </div>

      {/* Traffic Summary Table */}

      <div className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900">

        <div className="border-b border-slate-800 p-6">

          <h2 className="text-lg font-semibold text-white">
            DNS Traffic Summary
          </h2>

          <p className="mt-1 text-sm text-slate-400">
            Aggregated network monitoring statistics
          </p>

        </div>

        <div className="overflow-x-auto">

          <table className="w-full text-left text-sm">

            <thead className="bg-slate-950 text-slate-400">

              <tr>
                <th className="p-4">Metric</th>
                <th className="p-4">Count</th>
                <th className="p-4">Category</th>
              </tr>

            </thead>

            <tbody className="divide-y divide-slate-800">

              {[
                {
                  metric: "Total DNS Events",
                  count: data?.total_events,
                  category: "Network Activity",
                },
                {
                  metric: "DNS Queries",
                  count: data?.total_queries,
                  category: "Request",
                },
                {
                  metric: "DNS Responses",
                  count: data?.total_responses,
                  category: "Response",
                },
                {
                  metric: "Assessed Events",
                  count: data?.assessed_events,
                  category: "Security Analysis",
                },
                {
                  metric: "Unique Domains",
                  count: data?.unique_domains,
                  category: "Domain Monitoring",
                },
              ].map((item) => (

                <tr
                  key={item.metric}
                  className="transition-colors hover:bg-slate-800/50"
                >

                  <td className="p-4 text-slate-200">
                    {item.metric}
                  </td>

                  <td className="p-4 font-semibold text-cyan-400">
                    {item.count?.toLocaleString() ?? "—"}
                  </td>

                  <td className="p-4 text-slate-400">
                    {item.category}
                  </td>

                </tr>

              ))}

            </tbody>

          </table>

        </div>

      </div>

      {/* DNS Traffic Explorer */}
      <DnsEventsTable />
      {/* Footer */}

      <div className="border-t border-slate-800 pt-4 text-center text-xs text-slate-500">

        DNSGuard AI 2027 | DNS Traffic Monitoring

      </div>

    </div>
  );
}
