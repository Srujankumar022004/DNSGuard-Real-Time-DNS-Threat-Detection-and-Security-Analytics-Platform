import { Outlet } from "react-router-dom";

import Sidebar from "./Sidebar";
import Header from "./Header";

import { useAnalytics }from "../../hooks/useAnalytics";

export default function DashboardLayout() {

  const analytics = useAnalytics(5000);

  const {
    data,
    loading,
    error,
    lastUpdated,
    refresh,
  } = analytics;

  return (
    <div className="flex min-h-screen bg-slate-950 text-slate-200">

      <Sidebar />

      <div className="flex min-w-0 flex-1 flex-col">

        <Header
          connected={data !== null && error === null}
          lastUpdated={lastUpdated}
          onRefresh={refresh}
        />

        <main className="flex-1 overflow-x-auto p-6">

          {error && (
            <div className="mb-6 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-400">
              Backend connection error: {error}
            </div>
          )}

          {loading && (
            <div className="mb-6 rounded-xl border border-cyan-500/30 bg-cyan-500/10 p-4 text-sm text-cyan-400">
              Loading DNS analytics...
            </div>
          )}

          <Outlet context={analytics} />

        </main>

        <footer className="border-t border-slate-800 px-6 py-4 text-center text-xs text-slate-500">

          DNSGuard AI 2027 | DNS Spoofing Detection
          and Network Security Monitoring System

        </footer>

      </div>

    </div>
  );
}