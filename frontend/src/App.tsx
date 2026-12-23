
import { lazy, Suspense } from "react";

import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

import DashboardLayout from "./components/layout/DashboardLayout";

// Route-based lazy loading
const Overview = lazy(() => import("./pages/Overview"));
const Traffic = lazy(() => import("./pages/Traffic"));
const Alerts = lazy(() => import("./pages/Alerts"));
const Analytics = lazy(() => import("./pages/Analytics"));
const Settings = lazy(() => import("./pages/Settings"));
const Simulation = lazy(() => import("./pages/Simulation"));

// Page loading indicator
function PageLoader() {
  return (
    <div
      role="status"
      className="flex min-h-[300px] flex-col items-center justify-center gap-4"
    >
      <div
        className="h-10 w-10 animate-spin rounded-full border-4 border-slate-600 border-t-cyan-400"
        aria-hidden="true"
      />

      <p className="text-sm font-medium text-slate-400">
        Loading DNSGuard dashboard...
      </p>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<DashboardLayout />}>

          <Route
            index
            element={
              <Suspense fallback={<PageLoader />}>
                <Overview />
              </Suspense>
            }
          />

          <Route
            path="overview"
            element={
              <Suspense fallback={<PageLoader />}>
                <Overview />
              </Suspense>
            }
          />

          <Route
            path="traffic"
            element={
              <Suspense fallback={<PageLoader />}>
                <Traffic />
              </Suspense>
            }
          />

          <Route
            path="alerts"
            element={
              <Suspense fallback={<PageLoader />}>
                <Alerts />
              </Suspense>
            }
          />

          <Route
            path="analytics"
            element={
              <Suspense fallback={<PageLoader />}>
                <Analytics />
              </Suspense>
            }
          />

          <Route
            path="settings"
            element={
              <Suspense fallback={<PageLoader />}>
                <Settings />
              </Suspense>
            }
          />

          <Route
           path="simulation"
           element={
             <Suspense fallback={<PageLoader />}>
                <Simulation />
             </Suspense>
            }
          />

          <Route
            path="*"
            element={<Navigate to="/" replace />}
          />

        </Route>
      </Routes>
    </BrowserRouter>
  );
}