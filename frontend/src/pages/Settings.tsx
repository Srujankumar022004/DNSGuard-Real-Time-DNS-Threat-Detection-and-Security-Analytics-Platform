import { useState } from "react";

import {
  Settings as SettingsIcon,
  Server,
  Shield,
  Activity,
  Database,
  Save,
  RotateCcw,
  CheckCircle,
  XCircle,
  Info,
  Wifi,
  Clock,
} from "lucide-react";

interface Preferences {
  analystName: string;
  organization: string;
}

const STORAGE_KEY = "dnsguard-preferences";

const DEFAULT_PREFERENCES: Preferences = {
  analystName: "Security Analyst",
  organization: "DNSGuard Security Lab",
};

function loadPreferences(): Preferences {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);

    if (saved) {
      const parsed = JSON.parse(saved);

      return {
        analystName:
          typeof parsed.analystName === "string"
            ? parsed.analystName
            : DEFAULT_PREFERENCES.analystName,

        organization:
          typeof parsed.organization === "string"
            ? parsed.organization
            : DEFAULT_PREFERENCES.organization,
      };
    }
  } catch {
    return DEFAULT_PREFERENCES;
  }

  return DEFAULT_PREFERENCES;
}

export default function Settings() {
  const [preferences, setPreferences] =
    useState<Preferences>(loadPreferences);

  const [message, setMessage] = useState("");

  const [connectionStatus, setConnectionStatus] =
    useState<
      "idle" | "checking" | "connected" | "failed"
    >("idle");

  const [connectionMessage, setConnectionMessage] =
    useState("Connection has not been tested.");

  const [latency, setLatency] =
    useState<number | null>(null);

  const savePreferences = () => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(preferences)
      );

      setMessage("Preferences saved successfully.");
    } catch {
      setMessage("Unable to save preferences.");
    }
  };

  const resetPreferences = () => {
    setPreferences({ ...DEFAULT_PREFERENCES });

    try {
      localStorage.removeItem(STORAGE_KEY);

      setMessage("Default preferences restored.");
    } catch {
      setMessage("Unable to clear stored preferences.");
    }
  };

  const testConnection = async () => {
    setConnectionStatus("checking");

    setConnectionMessage(
      "Testing backend API connection..."
    );

    setLatency(null);

    const startTime = performance.now();

    const controller = new AbortController();

    const timeout = window.setTimeout(
      () => controller.abort(),
      5000
    );

    try {
      const response = await fetch(
        "/api/analytics/overview",
        {
          signal: controller.signal,
          cache: "no-store",
        }
      );

      if (!response.ok) {
        throw new Error(
          `HTTP error: ${response.status}`
        );
      }

      const result = await response.json();

      if (
        result.status !== "success" ||
        !result.overview ||
        typeof result.overview.total_events !== "number"
      ) {
        throw new Error("Invalid API response");
      }

      setLatency(
        Math.round(performance.now() - startTime)
      );

      setConnectionStatus("connected");

      setConnectionMessage(
        "Backend API is reachable and responding."
      );
    } catch (error) {
      setConnectionStatus("failed");

      setConnectionMessage(
        error instanceof Error
          ? error.message
          : "Unable to connect to backend."
      );
    } finally {
      window.clearTimeout(timeout);
    }
  };

  const systemInformation = [
    {
      label: "Application",
      value: "DNSGuard AI 2027",
    },
    {
      label: "Application Type",
      value: "DNS Threat Detection Platform",
    },
    {
      label: "Frontend Framework",
      value: "React + TypeScript",
    },
    {
      label: "Build Tool",
      value: "Vite",
    },
    {
      label: "UI Framework",
      value: "Tailwind CSS",
    },
    {
      label: "Backend",
      value: "Python",
    },
    {
      label: "Monitoring Environment",
      value: "Windows / VMware Lab",
    },
    {
      label: "Analytics Endpoint",
      value: "/api/analytics/overview",
    },
  ];

  return (
    <div className="space-y-6">

      {/* Page Header */}

      <div className="flex items-center gap-4">

        <div className="rounded-xl bg-cyan-500/10 p-3">

          <SettingsIcon className="h-7 w-7 text-cyan-400" />

        </div>

        <div>

          <h1 className="text-3xl font-bold text-white">
            System Settings
          </h1>

          <p className="mt-1 text-sm text-slate-400">
            Manage dashboard preferences and system connectivity
          </p>

        </div>

      </div>

      {/* Status Cards */}

      <div className="grid grid-cols-1 gap-5 md:grid-cols-3">

        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">

          <Server className="h-7 w-7 text-cyan-400" />

          <p className="mt-4 text-sm text-slate-400">
            Backend API
          </p>

          <h2 className="mt-2 text-xl font-bold text-white">

            {connectionStatus === "connected"
              ? "Connected"
              : connectionStatus === "failed"
                ? "Disconnected"
                : connectionStatus === "checking"
                  ? "Checking..."
                  : "Not Tested"}

          </h2>

        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">

          <Clock className="h-7 w-7 text-green-400" />

          <p className="mt-4 text-sm text-slate-400">
            Analytics Refresh Interval
          </p>

          <h2 className="mt-2 text-xl font-bold text-white">
            5 Seconds
          </h2>

        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">

          <Shield className="h-7 w-7 text-purple-400" />

          <p className="mt-4 text-sm text-slate-400">
            Platform Mode
          </p>

          <h2 className="mt-2 text-xl font-bold text-white">
            Security Monitoring
          </h2>

        </div>

      </div>

      {/* Backend Connectivity */}

      <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">

        <div className="flex items-center gap-3">

          <Wifi className="h-6 w-6 text-cyan-400" />

          <h2 className="text-lg font-semibold text-white">
            Backend Connectivity
          </h2>

        </div>

        <p className="mt-2 text-sm text-slate-400">
          Verify communication between the dashboard
          and the backend analytics API.
        </p>

        <div className="mt-6 space-y-4">

          <div>

            <label className="text-sm text-slate-400">
              API Endpoint
            </label>

            <div className="mt-2 rounded-xl border border-slate-800 bg-slate-950 p-4 font-mono text-sm text-cyan-400">

              /api/analytics/overview

            </div>

          </div>

          <div className="flex flex-wrap items-center gap-4">

            <button
              onClick={testConnection}
              disabled={connectionStatus === "checking"}
              className="flex items-center gap-2 rounded-xl bg-cyan-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-cyan-500 disabled:opacity-50"
            >

              <Activity className="h-4 w-4" />

              {connectionStatus === "checking"
                ? "Testing Connection..."
                : "Test API Connection"}

            </button>

            {connectionStatus === "connected" && (

              <div className="flex items-center gap-2 text-sm text-green-400">

                <CheckCircle className="h-5 w-5" />

                Connected

              </div>

            )}

            {connectionStatus === "failed" && (

              <div className="flex items-center gap-2 text-sm text-red-400">

                <XCircle className="h-5 w-5" />

                Connection Failed

              </div>

            )}

          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-950 p-4">

            <p className="text-sm text-slate-300">
              {connectionMessage}
            </p>

            {latency !== null && (

              <p className="mt-2 text-sm text-cyan-400">

                Request Duration: {latency} ms

              </p>

            )}

          </div>

        </div>

      </div>

      {/* Analyst Preferences */}

      <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">

        <div className="flex items-center gap-3">

          <SettingsIcon className="h-6 w-6 text-purple-400" />

          <h2 className="text-lg font-semibold text-white">
            Analyst Preferences
          </h2>

        </div>

        <p className="mt-2 text-sm text-slate-400">
          Customize your locally stored analyst profile.
        </p>

        <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2">

          <div>

            <label
              htmlFor="analystName"
              className="text-sm text-slate-400"
            >
              Analyst Name
            </label>

            <input
              id="analystName"
              type="text"
              value={preferences.analystName}
              onChange={(event) =>
                setPreferences({
                  ...preferences,
                  analystName: event.target.value,
                })
              }
              className="mt-2 w-full rounded-xl border border-slate-700 bg-slate-950 p-3 text-white outline-none focus:border-cyan-500"
            />

          </div>

          <div>

            <label
              htmlFor="organization"
              className="text-sm text-slate-400"
            >
              Organization
            </label>

            <input
              id="organization"
              type="text"
              value={preferences.organization}
              onChange={(event) =>
                setPreferences({
                  ...preferences,
                  organization: event.target.value,
                })
              }
              className="mt-2 w-full rounded-xl border border-slate-700 bg-slate-950 p-3 text-white outline-none focus:border-cyan-500"
            />

          </div>

        </div>

        <div className="mt-6 flex flex-wrap gap-3">

          <button
            onClick={savePreferences}
            className="flex items-center gap-2 rounded-xl bg-cyan-600 px-5 py-3 text-sm font-semibold text-white hover:bg-cyan-500"
          >

            <Save className="h-4 w-4" />

            Save Preferences

          </button>

          <button
            onClick={resetPreferences}
            className="flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-800 px-5 py-3 text-sm font-semibold text-slate-300 hover:bg-slate-700"
          >

            <RotateCcw className="h-4 w-4" />

            Reset Defaults

          </button>

        </div>

        {message && (

          <div
            role="status"
            className="mt-4 rounded-xl border border-slate-700 bg-slate-950 p-4 text-sm text-slate-300"
          >

            {message}

          </div>

        )}

      </div>

      {/* System Information */}

      <div className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900">

        <div className="border-b border-slate-800 p-6">

          <div className="flex items-center gap-3">

            <Database className="h-6 w-6 text-green-400" />

            <h2 className="text-lg font-semibold text-white">
              System Information
            </h2>

          </div>

          <p className="mt-2 text-sm text-slate-400">
            Application architecture and technology details
          </p>

        </div>

        <div className="divide-y divide-slate-800">

          {systemInformation.map((item) => (

            <div
              key={item.label}
              className="flex flex-wrap items-center justify-between gap-3 px-6 py-4 hover:bg-slate-800/40"
            >

              <span className="text-sm text-slate-400">

                {item.label}

              </span>

              <span className="break-all text-sm font-medium text-cyan-400">

                {item.value}

              </span>

            </div>

          ))}

        </div>

      </div>

      {/* About DNSGuard */}

      <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">

        <div className="flex items-center gap-3">

          <Info className="h-6 w-6 text-cyan-400" />

          <h2 className="text-lg font-semibold text-white">
            About DNSGuard AI 2027
          </h2>

        </div>

        <p className="mt-4 text-sm leading-relaxed text-slate-400">

          DNSGuard AI 2027 is a cybersecurity platform
          designed for DNS traffic monitoring, suspicious
          activity detection, threat assessment and
          security analytics within an authorized
          network laboratory environment.

        </p>

        <div className="mt-5 rounded-xl border border-slate-800 bg-slate-950 p-4">

          <p className="text-sm text-slate-400">

            Analyst preferences are stored locally
            in this browser. They do not modify
            backend detection rules, authentication,
            packet capture or security policies.

          </p>

        </div>

      </div>

      {/* Footer */}

      <div className="border-t border-slate-800 pt-4 text-center text-xs text-slate-500">

        DNSGuard AI 2027 | System Configuration and Management

      </div>

    </div>
  );
}