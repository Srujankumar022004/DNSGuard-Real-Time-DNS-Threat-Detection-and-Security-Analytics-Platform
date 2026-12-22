import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";

import { Activity } from "lucide-react";

import type { AnalyticsOverview } from "../../types/analytics";

interface TrafficChartProps {
  data: AnalyticsOverview | null;
}

export default function TrafficChart({
  data,
}: TrafficChartProps) {
  const chartData = [
    {
      name: "DNS Queries",
      count: data?.total_queries ?? 0,
      color: "#3b82f6",
    },
    {
      name: "DNS Responses",
      count: data?.total_responses ?? 0,
      color: "#10b981",
    },
  ];

  return (
    <section className="rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-lg">

      <div className="mb-6 flex items-center gap-3">

        <div className="rounded-xl bg-blue-500/10 p-3">
          <Activity
            size={22}
            className="text-blue-400"
          />
        </div>

        <div>
          <h2 className="text-lg font-semibold text-white">
            DNS Traffic Overview
          </h2>

          <p className="text-sm text-slate-400">
            DNS query and response distribution
          </p>
        </div>

      </div>

      <div className="mb-6 grid grid-cols-2 gap-4">

        <div className="rounded-xl bg-slate-950 p-4">
          <p className="text-sm text-slate-400">
            Total Queries
          </p>

          <h3 className="mt-2 text-2xl font-bold text-blue-400">
            {data
              ? data.total_queries.toLocaleString()
              : "—"}
          </h3>
        </div>

        <div className="rounded-xl bg-slate-950 p-4">
          <p className="text-sm text-slate-400">
            Total Responses
          </p>

          <h3 className="mt-2 text-2xl font-bold text-emerald-400">
            {data
              ? data.total_responses.toLocaleString()
              : "—"}
          </h3>
        </div>

      </div>

      {!data ? (
        <div className="flex h-[300px] items-center justify-center text-slate-400">
          Analytics data unavailable
        </div>
      ) : (
        <div className="h-[300px] w-full">

          <ResponsiveContainer
            width="100%"
            height="100%"
          >

            <BarChart data={chartData}>

              <CartesianGrid
                strokeDasharray="3 3"
                stroke="#1e293b"
                vertical={false}
              />

              <XAxis
                dataKey="name"
                stroke="#94a3b8"
                tickLine={false}
                axisLine={false}
              />

              <YAxis
                stroke="#94a3b8"
                tickLine={false}
                axisLine={false}
                allowDecimals={false}
              />

              <Tooltip
                cursor={{
                  fill: "#1e293b",
                }}
                contentStyle={{
                  backgroundColor: "#0f172a",
                  border: "1px solid #334155",
                  borderRadius: "12px",
                  color: "#ffffff",
                }}
                itemStyle={{
                  color: "#ffffff",
                }}
              />

              <Bar
                dataKey="count"
                name="DNS Events"
                radius={[8, 8, 0, 0]}
                maxBarSize={90}
              >

                {chartData.map((entry) => (
                  <Cell
                    key={entry.name}
                    fill={entry.color}
                  />
                ))}

              </Bar>

            </BarChart>

          </ResponsiveContainer>

        </div>
      )}

      <div className="mt-4 flex items-center gap-2 text-xs text-slate-500">
        <span className="h-2 w-2 rounded-full bg-blue-500" />
        Source: DNSGuard backend analytics
      </div>

    </section>
  );
}