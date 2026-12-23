import { Outlet } from "react-router-dom";
import { FlaskConical } from "lucide-react";

import Sidebar from "./Sidebar";
import Header from "./Header";

import { useAnalytics } from "../../hooks/useAnalytics";

const isDemoMode =
  import.meta.env.VITE_DEMO_MODE === "true";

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

          {isDemoMode && (
            <div className="mb-6 flex items-start gap-3 rounded-xl border border-cyan-500/30 bg-cyan-500/10 p-4">

              <FlaskConical
                className="mt-1 shrink-0 text-cyan-400"
                size={22}
              />

              <div>
                <h3 className="font-semibold text-cyan-400">
                  Interactive Public Demo
                </h3>

                <p className="mt-1 text-sm text-slate-300">
                  This dashboard displays synthetic DNS traffic
                  and security alerts. Explore Attack Simulation
                  to test the DNSGuard detection engine safely.
                  No real network packets are transmitted.
                </p>
              </div>

            </div>
          )}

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

          DNSGuard | Real-Time DNS Threat Detection
          and Security Analytics Platform | v1.1.0

        </footer>

      </div>

    </div>
  );
}