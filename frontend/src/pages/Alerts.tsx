import { useOutletContext } from "react-router-dom";

import {
  ShieldAlert,
  ShieldCheck,
  AlertTriangle,
  Activity,
  Shield,
  Eye,
} from "lucide-react";

import MetricCard from "../components/dashboard/MetricCard";
import ThreatChart from "../components/dashboard/ThreatChart";
import SecurityAlertsTable from "../components/dashboard/SecurityAlertsTable";

import type { AnalyticsOverview } from "../types/analytics";

interface AlertsContext {
  data: AnalyticsOverview | null;
  loading: boolean;
  error: string | null;
}

export default function Alerts() {
  const { data, loading, error } =
    useOutletContext<AlertsContext>();

  const assessedEvents = data?.assessed_events ?? 0;
  const suspiciousEvents = data?.suspicious_events ?? 0;
  const criticalEvents = data?.critical_events ?? 0;

  const suspiciousRate =
    assessedEvents > 0
      ? (suspiciousEvents / assessedEvents) * 100
      : 0;

  const criticalRate =
    assessedEvents > 0
      ? (criticalEvents / assessedEvents) * 100
      : 0;

  const threatStatus = !data
    ? "Unknown"
    : criticalEvents > 0
      ? "Critical"
      : suspiciousEvents > 0
        ? "Elevated"
        : "Normal";

  const statusColor = !data
    ? "text-slate-400"
    : criticalEvents > 0
      ? "text-red-400"
      : suspiciousEvents > 0
        ? "text-yellow-400"
        : "text-green-400";

  return (
    <div className="space-y-6">

      {/* Page Header */}

      <div className="flex items-center gap-4">

        <div className="rounded-xl bg-red-500/10 p-3">
          <ShieldAlert className="h-7 w-7 text-red-400" />
        </div>

        <div>
          <h1 className="text-3xl font-bold text-white">
            Threat Alerts
          </h1>

          <p className="mt-1 text-sm text-slate-400">
            DNS threat detection and security monitoring
          </p>
        </div>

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
        </div>
      )}

      {/* Security Status */}

      <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">

        <div className="flex items-center justify-between">

          <div>

            <p className="text-sm text-slate-400">
              Observed Threat Status
            </p>

            <h2 className={`mt-2 text-3xl font-bold ${statusColor}`}>
              {threatStatus}
            </h2>

            <p className="mt-2 text-sm text-slate-500">
              Based on aggregated DNS security events
            </p>

          </div>

          <Shield className={`h-12 w-12 ${statusColor}`} />

        </div>

      </div>

      {/* Security Metrics */}

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">

        <MetricCard
          title="Assessed Events"
          value={data?.assessed_events ?? "—"}
          icon={Eye}
          color="text-cyan-400"
          description="DNS events evaluated for threats"
        />

        <MetricCard
          title="Suspicious Events"
          value={data?.suspicious_events ?? "—"}
          icon={AlertTriangle}
          color="text-yellow-400"
          description="Potential DNS security anomalies"
        />

        <MetricCard
          title="Critical Events"
          value={data?.critical_events ?? "—"}
          icon={ShieldAlert}
          color="text-red-400"
          description="Critical severity detections"
        />

        <MetricCard
          title="Average Threat Score"
          value={
            data
              ? data.average_threat_score.toFixed(2)
              : "—"
          }
          icon={Activity}
          color="text-purple-400"
          description="Average observed threat score"
        />

      </div>

      {/* Individual Security Alerts */}

       <SecurityAlertsTable />

      {/* Threat Visualization */}

      <ThreatChart data={data} />

      {/* Threat Distribution */}

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">

        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">

          <h2 className="text-lg font-semibold text-white">
            Suspicious Event Rate
          </h2>

          <p className="mt-5 text-4xl font-bold text-yellow-400">

            {data && assessedEvents > 0
              ? `${suspiciousRate.toFixed(2)}%`
              : "—"}

          </p>

          <div className="mt-5 h-3 overflow-hidden rounded-full bg-slate-800">

            <div
              className="h-full rounded-full bg-yellow-500 transition-all duration-500"
              style={{
                width: `${Math.min(suspiciousRate, 100)}%`,
              }}
            />

          </div>

          <p className="mt-4 text-sm text-slate-400">
            Suspicious events relative to assessed events.
          </p>

        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">

          <h2 className="text-lg font-semibold text-white">
            Critical Event Rate
          </h2>

          <p className="mt-5 text-4xl font-bold text-red-400">

            {data && assessedEvents > 0
              ? `${criticalRate.toFixed(2)}%`
              : "—"}

          </p>

          <div className="mt-5 h-3 overflow-hidden rounded-full bg-slate-800">

            <div
              className="h-full rounded-full bg-red-500 transition-all duration-500"
              style={{
                width: `${Math.min(criticalRate, 100)}%`,
              }}
            />

          </div>

          <p className="mt-4 text-sm text-slate-400">
            Critical events relative to assessed events.
          </p>

        </div>

      </div>

      {/* Security Summary */}

      <div className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900">

        <div className="border-b border-slate-800 p-6">

          <h2 className="text-lg font-semibold text-white">
            Security Detection Summary
          </h2>

          <p className="mt-1 text-sm text-slate-400">
            Aggregated threat detection statistics
          </p>

        </div>

        <div className="overflow-x-auto">

          <table className="w-full text-left text-sm">

            <thead className="bg-slate-950 text-slate-400">

              <tr>
                <th className="p-4">Detection Metric</th>
                <th className="p-4">Value</th>
                <th className="p-4">Category</th>
              </tr>

            </thead>

            <tbody className="divide-y divide-slate-800">

              {[
                {
                  name: "Assessed Events",
                  value: data?.assessed_events,
                  category: "Monitoring",
                  color: "text-cyan-400",
                },
                {
                  name: "Suspicious Events",
                  value: data?.suspicious_events,
                  category: "Suspicious",
                  color: "text-yellow-400",
                },
                {
                  name: "Critical Events",
                  value: data?.critical_events,
                  category: "Critical",
                  color: "text-red-400",
                },
                {
                  name: "Average Threat Score",
                  value: data?.average_threat_score,
                  category: "Risk Analysis",
                  color: "text-purple-400",
                },
                {
                  name: "Highest Threat Score",
                  value: data?.highest_threat_score,
                  category: "Risk Analysis",
                  color: "text-orange-400",
                },
              ].map((item) => (

                <tr
                  key={item.name}
                  className="transition-colors hover:bg-slate-800/50"
                >

                  <td className="p-4 text-slate-200">
                    {item.name}
                  </td>

                  <td className={`p-4 font-semibold ${item.color}`}>
                    {item.value?.toLocaleString() ?? "—"}
                  </td>

                  <td className={`p-4 ${item.color}`}>
                    {item.category}
                  </td>

                </tr>

              ))}

            </tbody>

          </table>

        </div>

      </div>

      {/* Monitoring Information */}

      <div className="flex items-start gap-4 rounded-2xl border border-slate-800 bg-slate-900 p-6">

        <ShieldCheck className="mt-1 h-6 w-6 shrink-0 text-cyan-400" />

        <div>

          <h3 className="font-semibold text-white">
            DNS Security Monitoring
          </h3>

          <p className="mt-2 text-sm leading-relaxed text-slate-400">
            DNSGuard analyzes observed DNS traffic and
            presents aggregated security statistics.
            Suspicious and critical events require
            further investigation before confirming
            a security incident.
          </p>

        </div>

      </div>

      {/* Footer */}

      <div className="border-t border-slate-800 pt-4 text-center text-xs text-slate-500">

        DNSGuard AI 2027 | Threat Detection and Security Monitoring

      </div>

    </div>
  );
}