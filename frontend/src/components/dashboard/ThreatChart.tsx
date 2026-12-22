import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
} from "recharts";

import type { AnalyticsOverview } from "../../types/analytics";

interface ThreatChartProps {
  data: AnalyticsOverview | null;
}

export default function ThreatChart({
  data,
}: ThreatChartProps) {
  const assessed = data?.assessed_events ?? 0;
  const suspicious = data?.suspicious_events ?? 0;
  const critical = data?.critical_events ?? 0;

  const nonFlagged = Math.max(
    0,
    assessed - suspicious - critical
  );

  const chartData = [
    {
      name: "Non-flagged Events",
      value: nonFlagged,
      color: "#22c55e",
    },
    {
      name: "Suspicious Events",
      value: suspicious,
      color: "#f59e0b",
    },
    {
      name: "Critical Events",
      value: critical,
      color: "#ef4444",
    },
  ];

  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-lg">
      <div className="mb-6">
        <h2 className="text-lg font-semibold text-white">
          Threat Distribution
        </h2>

        <p className="mt-1 text-sm text-slate-400">
          DNS security assessment overview
        </p>
      </div>

      <div className="relative h-72 w-full">
        {assessed > 0 ? (
          <>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={chartData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={75}
                  outerRadius={105}
                  paddingAngle={2}
                  stroke="none"
                >
                  {chartData.map((entry) => (
                    <Cell
                      key={entry.name}
                      fill={entry.color}
                    />
                  ))}
                </Pie>

                <Tooltip
                  contentStyle={{
                    backgroundColor: "#0f172a",
                    border: "1px solid #334155",
                    borderRadius: "12px",
                  }}
                  itemStyle={{
                    color: "#ffffff",
                  }}
                />
              </PieChart>
            </ResponsiveContainer>

            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-3xl font-bold text-white">
                {assessed.toLocaleString()}
              </span>

              <span className="text-xs text-slate-400">
                Assessed Events
              </span>
            </div>
          </>
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-slate-400">
            {data
              ? "No assessed events available"
              : "Analytics data unavailable"}
          </div>
        )}
      </div>

      <div className="mt-4 space-y-4">
        {chartData.map((item) => (
          <div
            key={item.name}
            className="flex items-center justify-between"
          >
            <div className="flex items-center gap-3">
              <span
                className="h-3 w-3 rounded-full"
                style={{
                  backgroundColor: item.color,
                }}
              />

              <span className="text-sm text-slate-300">
                {item.name}
              </span>
            </div>

            <span className="font-semibold text-white">
              {data ? item.value.toLocaleString() : "—"}
            </span>
          </div>
        ))}
      </div>

      <div className="mt-6 border-t border-slate-800 pt-4">
        <div className="flex items-center justify-between">
          <span className="text-sm text-slate-400">
            Average Threat Score
          </span>

          <span className="font-semibold text-cyan-400">
            {data
              ? data.average_threat_score.toFixed(2)
              : "—"}
          </span>
        </div>

        <div className="mt-3 flex items-center justify-between">
          <span className="text-sm text-slate-400">
            Highest Threat Score
          </span>

          <span className="font-semibold text-red-400">
            {data
              ? data.highest_threat_score.toFixed(2)
              : "—"}
          </span>
        </div>
      </div>
    </div>
  );
}