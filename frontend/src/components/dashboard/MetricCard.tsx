import type { LucideIcon } from "lucide-react";

interface MetricCardProps {
  title: string;
  value: number | string;
  icon: LucideIcon;
  color?: string;
  description?: string;
}

export default function MetricCard({
  title,
  value,
  icon: Icon,
  color = "text-cyan-400",
  description,
}: MetricCardProps) {
  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-lg transition-all duration-300 hover:border-slate-600">

      <div className="flex items-center justify-between">

        <p className="text-sm font-medium text-slate-400">
          {title}
        </p>

        <div className={`rounded-xl bg-slate-800 p-3 ${color}`}>
          <Icon size={24} />
        </div>

      </div>

      <h2 className={`mt-4 text-3xl font-bold ${color}`}>
        {typeof value === "number"
          ? value.toLocaleString()
          : value}
      </h2>

      {description && (
        <p className="mt-2 text-xs text-slate-500">
          {description}
        </p>
      )}

    </div>
  );
}