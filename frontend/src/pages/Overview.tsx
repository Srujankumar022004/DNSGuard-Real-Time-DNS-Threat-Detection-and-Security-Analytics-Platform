import { useOutletContext } from "react-router-dom";

import {
  Activity,
  ArrowUpRight,
  ArrowDownLeft,
  ShieldAlert,
  ShieldCheck,
  Globe,
  AlertTriangle,
  Gauge,
} from "lucide-react";

import MetricCard from "../components/dashboard/MetricCard";
import TrafficChart from "../components/dashboard/TrafficChart";
import ThreatChart from "../components/dashboard/ThreatChart";

import type { AnalyticsOverview } from "../types/analytics";

interface OverviewContext {
  data: AnalyticsOverview | null;
  loading: boolean;
  error: string | null;
}

export default function Overview() {
  const { data, loading, error } =
    useOutletContext<OverviewContext>();

  return (
    <div className="space-y-6">

      {/* Page Heading */}

      <div>
        <h1 className="text-3xl font-bold text-white">
          Security Overview
        </h1>

        <p className="mt-2 text-sm text-slate-400">
          Real-time DNS monitoring and threat intelligence
        </p>
      </div>

      {/* Loading State */}

      {loading && !data && (
        <div className="rounded-xl border border-cyan-900 bg-cyan-950/30 p-4 text-cyan-400">
          Loading DNS security analytics...
        </div>
      )}

      {/* Error State */}

      {error && (
        <div className="rounded-xl border border-red-900 bg-red-950/30 p-4 text-red-400">
          {error}
        </div>
      )}

      {/* Metric Cards */}

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">

        <MetricCard
          title="Total DNS Events"
          value={data?.total_events ?? "—"}
          icon={Activity}
          color="text-cyan-400"
          description="Captured DNS traffic"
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
          title="Assessed Events"
          value={data?.assessed_events ?? "—"}
          icon={ShieldCheck}
          color="text-green-400"
          description="Security assessed events"
        />

        <MetricCard
          title="Suspicious Events"
          value={data?.suspicious_events ?? "—"}
          icon={AlertTriangle}
          color="text-yellow-400"
          description="Potential DNS threats"
        />

        <MetricCard
          title="Critical Events"
          value={data?.critical_events ?? "—"}
          icon={ShieldAlert}
          color="text-red-400"
          description="Critical security events"
        />

        <MetricCard
          title="Unique Domains"
          value={data?.unique_domains ?? "—"}
          icon={Globe}
          color="text-indigo-400"
          description="Observed DNS domains"
        />

        <MetricCard
          title="Average Threat Score"
          value={
            data
              ? data.average_threat_score.toFixed(2)
              : "—"
          }
          icon={Gauge}
          color="text-orange-400"
          description="Average assessed threat score"
        />

      </div>

      {/* Analytics Charts */}

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">

        <TrafficChart data={data} />

        <ThreatChart data={data} />

      </div>

      {/* Security Monitoring Status */}

      <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">

        <h2 className="text-lg font-semibold text-white">
          Security Monitoring Status
        </h2>

        <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-3">

          <div className="rounded-xl bg-slate-950 p-4">

            <p className="text-sm text-slate-400">
              Analytics API
            </p>

            <p
              className={`mt-2 font-semibold ${
                error
                  ? "text-red-400"
                  : data
                    ? "text-green-400"
                    : "text-yellow-400"
              }`}
            >
              {error
                ? "Connection Error"
                : data
                  ? "Connected"
                  : "Connecting"}
            </p>

          </div>

          <div className="rounded-xl bg-slate-950 p-4">

            <p className="text-sm text-slate-400">
              Refresh Interval
            </p>

            <p className="mt-2 font-semibold text-cyan-400">
              5 Seconds
            </p>

          </div>

          <div className="rounded-xl bg-slate-950 p-4">

            <p className="text-sm text-slate-400">
              Highest Threat Score
            </p>

            <p className="mt-2 font-semibold text-orange-400">
              {data
                ? data.highest_threat_score.toFixed(2)
                : "—"}
            </p>

          </div>

        </div>

      </div>

      {/* Footer */}

      <div className="border-t border-slate-800 pt-4 text-center text-xs text-slate-500">

        DNSGuard AI 2027 | DNS Threat Detection
        and Security Analytics Platform

      </div>

    </div>
  );
}