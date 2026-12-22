import { useOutletContext } from "react-router-dom";

import {
  BarChart3,
  Activity,
  ShieldCheck,
  ShieldAlert,
  Target,
  Download,
} from "lucide-react";

import MetricCard from "../components/dashboard/MetricCard";
import TrafficChart from "../components/dashboard/TrafficChart";
import ThreatChart from "../components/dashboard/ThreatChart";

import type { AnalyticsOverview } from "../types/analytics";

interface AnalyticsContext {
  data: AnalyticsOverview | null;
  loading: boolean;
  error: string | null;
}

export default function Analytics() {
  const { data, loading, error } =
    useOutletContext<AnalyticsContext>();

  const totalEvents = data?.total_events ?? 0;
  const totalResponses = data?.total_responses ?? 0;
  const assessedEvents = data?.assessed_events ?? 0;
  const suspiciousEvents = data?.suspicious_events ?? 0;
  const criticalEvents = data?.critical_events ?? 0;

  const assessmentCoverage =
    totalResponses > 0
      ? (assessedEvents / totalResponses) * 100
      : 0;

  const suspiciousRate =
    assessedEvents > 0
      ? (suspiciousEvents / assessedEvents) * 100
      : 0;

  const criticalRate =
    assessedEvents > 0
      ? (criticalEvents / assessedEvents) * 100
      : 0;

  const analyticsRows = [
    {
      name: "Total DNS Events",
      value: data?.total_events,
      category: "Traffic",
    },
    {
      name: "DNS Queries",
      value: data?.total_queries,
      category: "Traffic",
    },
    {
      name: "DNS Responses",
      value: data?.total_responses,
      category: "Traffic",
    },
    {
      name: "Assessed Events",
      value: data?.assessed_events,
      category: "Security",
    },
    {
      name: "Suspicious Events",
      value: data?.suspicious_events,
      category: "Threat Detection",
    },
    {
      name: "Critical Events",
      value: data?.critical_events,
      category: "Threat Detection",
    },
    {
      name: "Unique Domains",
      value: data?.unique_domains,
      category: "DNS Monitoring",
    },
    {
      name: "Average Threat Score",
      value: data?.average_threat_score,
      category: "Risk Analysis",
    },
    {
      name: "Highest Threat Score",
      value: data?.highest_threat_score,
      category: "Risk Analysis",
    },
  ];

  const downloadReport = () => {
    if (!data) return;

    const rows = [
      ["Metric", "Value", "Category"],
      ...analyticsRows.map((item) => [
        item.name,
        String(item.value ?? ""),
        item.category,
      ]),
      [
        "Response Assessment Ratio",
        `${assessmentCoverage.toFixed(2)}%`,
        "Security Analytics",
      ],
      [
        "Suspicious Event Rate",
        `${suspiciousRate.toFixed(2)}%`,
        "Security Analytics",
      ],
      [
        "Critical Event Rate",
        `${criticalRate.toFixed(2)}%`,
        "Security Analytics",
      ],
      [
        "Report Generated",
        new Date().toISOString(),
        "Metadata",
      ],
    ];

    const csv = rows
      .map((row) => row.join(","))
      .join("\n");

    const blob = new Blob([csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;

    link.download =
      `DNSGuard-Analytics-${new Date()
        .toISOString()
        .slice(0, 10)}.csv`;

    document.body.appendChild(link);

    link.click();

    link.remove();

    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const rateCards = [
    {
      title: "Response Assessment Ratio",
      value: assessmentCoverage,
      available: totalResponses > 0,
      color: "text-cyan-400",
      bar: "bg-cyan-500",
      description:
        "Assessed events relative to captured DNS responses.",
    },
    {
      title: "Suspicious Event Rate",
      value: suspiciousRate,
      available: assessedEvents > 0,
      color: "text-yellow-400",
      bar: "bg-yellow-500",
      description:
        "Suspicious events relative to assessed events.",
    },
    {
      title: "Critical Event Rate",
      value: criticalRate,
      available: assessedEvents > 0,
      color: "text-red-400",
      bar: "bg-red-500",
      description:
        "Critical events relative to assessed events.",
    },
  ];

  return (
    <div className="space-y-6">

      {/* Page Header */}

      <div className="flex flex-wrap items-center justify-between gap-4">

        <div className="flex items-center gap-4">

          <div className="rounded-xl bg-purple-500/10 p-3">
            <BarChart3 className="h-7 w-7 text-purple-400" />
          </div>

          <div>
            <h1 className="text-3xl font-bold text-white">
              Security Analytics
            </h1>

            <p className="mt-1 text-sm text-slate-400">
              Advanced DNS traffic and threat intelligence analytics
            </p>
          </div>

        </div>

        <button
          onClick={downloadReport}
          disabled={!data || Boolean(error)}
          className="flex items-center gap-2 rounded-xl bg-cyan-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-cyan-500 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Download className="h-4 w-4" />

          Export CSV Report
        </button>

      </div>

      {/* Loading State */}

      {loading && !data && (
        <div className="rounded-xl border border-cyan-900 bg-cyan-950/30 p-4 text-cyan-400">
          Loading security analytics...
        </div>
      )}

      {/* Error State */}

      {error && (
        <div className="rounded-xl border border-red-900 bg-red-950/30 p-4 text-red-400">
          {error}
          {data && " Displaying the last available statistics."}
        </div>
      )}

      {/* Analytics Metrics */}

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">

        <MetricCard
          title="Total DNS Events"
          value={data ? totalEvents : "—"}
          icon={Activity}
          color="text-cyan-400"
          description="Total observed DNS activity"
        />

        <MetricCard
          title="Assessment Ratio"
          value={
            data && totalResponses > 0
              ? `${assessmentCoverage.toFixed(2)}%`
              : "—"
          }
          icon={ShieldCheck}
          color="text-green-400"
          description="Assessed events relative to responses"
        />

        <MetricCard
          title="Average Threat Score"
          value={
            data
              ? data.average_threat_score.toFixed(2)
              : "—"
          }
          icon={Target}
          color="text-purple-400"
          description="Average observed security risk"
        />

        <MetricCard
          title="Highest Threat Score"
          value={
            data
              ? data.highest_threat_score.toFixed(2)
              : "—"
          }
          icon={ShieldAlert}
          color="text-red-400"
          description="Maximum observed threat score"
        />

      </div>

      {/* Analytics Charts */}

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">

        <TrafficChart data={data} />

        <ThreatChart data={data} />

      </div>

      {/* Security Performance Indicators */}

      <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">

        <h2 className="text-lg font-semibold text-white">
          Security Monitoring Indicators
        </h2>

        <p className="mt-1 text-sm text-slate-400">
          Calculated from observed DNS statistics
        </p>

        <div className="mt-6 grid grid-cols-1 gap-5 lg:grid-cols-3">

          {rateCards.map((item) => (

            <div
              key={item.title}
              className="rounded-xl border border-slate-800 bg-slate-950 p-5"
            >

              <p className="text-sm text-slate-400">
                {item.title}
              </p>

              <h3 className={`mt-3 text-3xl font-bold ${item.color}`}>

                {data && item.available
                  ? `${item.value.toFixed(2)}%`
                  : "—"}

              </h3>

              <div className="mt-5 h-3 overflow-hidden rounded-full bg-slate-800">

                <div
                  className={`h-full rounded-full transition-all duration-500 ${item.bar}`}
                  style={{
                    width: `${Math.max(
                      0,
                      Math.min(item.value, 100)
                    )}%`,
                  }}
                />

              </div>

              <p className="mt-4 text-xs leading-relaxed text-slate-500">
                {item.description}
              </p>

            </div>

          ))}

        </div>

      </div>

      {/* Analytics Summary Table */}

      <div className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900">

        <div className="border-b border-slate-800 p-6">

          <h2 className="text-lg font-semibold text-white">
            Detailed Analytics Summary
          </h2>

          <p className="mt-1 text-sm text-slate-400">
            Aggregated DNS traffic and security statistics
          </p>

        </div>

        <div className="overflow-x-auto">

          <table className="w-full text-left text-sm">

            <thead className="bg-slate-950 text-slate-400">

              <tr>
                <th className="p-4">Metric</th>
                <th className="p-4">Value</th>
                <th className="p-4">Category</th>
              </tr>

            </thead>

            <tbody className="divide-y divide-slate-800">

              {analyticsRows.map((item) => (

                <tr
                  key={item.name}
                  className="transition-colors hover:bg-slate-800/50"
                >

                  <td className="p-4 text-slate-200">
                    {item.name}
                  </td>

                  <td className="p-4 font-semibold text-cyan-400">
                    {item.value?.toLocaleString() ?? "—"}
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

      {/* Analytics Information */}

      <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">

        <div className="flex items-center gap-3">

          <BarChart3 className="h-6 w-6 text-purple-400" />

          <h2 className="font-semibold text-white">
            Analytics Engine
          </h2>

        </div>

        <p className="mt-3 text-sm leading-relaxed text-slate-400">

          DNSGuard provides aggregated DNS traffic analytics,
          threat assessment statistics and downloadable
          security reports. These indicators describe observed
          network activity and do not independently establish
          detection accuracy or confirmed attack incidents.

        </p>

      </div>

      {/* Footer */}

      <div className="border-t border-slate-800 pt-4 text-center text-xs text-slate-500">

        DNSGuard AI 2027 | Advanced Security Analytics

      </div>

    </div>
  );
}