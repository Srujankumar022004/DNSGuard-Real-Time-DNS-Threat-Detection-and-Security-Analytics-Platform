import {
  RefreshCw,
  Wifi,
  WifiOff,
  Clock,
} from "lucide-react";

interface HeaderProps {
  connected: boolean;
  lastUpdated: Date | null;
  onRefresh: () => void;
}

export default function Header({
  connected,
  lastUpdated,
  onRefresh,
}: HeaderProps) {
  return (
    <header className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 bg-slate-950 px-6 py-4">

      <div>
        <h2 className="text-xl font-bold text-white">
          Security Operations Center
        </h2>

        <p className="mt-1 text-sm text-slate-400">
          DNSGuard AI 2027 Monitoring Platform
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-4">

        <div
          className={`flex items-center gap-2 rounded-full px-3 py-2 text-xs font-medium ${
            connected
              ? "bg-emerald-500/10 text-emerald-400"
              : "bg-red-500/10 text-red-400"
          }`}
        >
          {connected ? (
            <Wifi size={16} />
          ) : (
            <WifiOff size={16} />
          )}

          {connected
            ? "Backend Connected"
            : "Awaiting Connection"}
        </div>

        <div className="flex items-center gap-2 text-xs text-slate-400">

          <Clock size={16} />

          <span>
            {lastUpdated
              ? lastUpdated.toLocaleTimeString()
              : "Waiting for data"}
          </span>

        </div>

        <button
          type="button"
          onClick={onRefresh}
          className="flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-4 py-2 text-sm text-cyan-400 transition-colors hover:bg-slate-800"
        >
          <RefreshCw size={16} />
          Refresh
        </button>

      </div>

    </header>
  );
}
