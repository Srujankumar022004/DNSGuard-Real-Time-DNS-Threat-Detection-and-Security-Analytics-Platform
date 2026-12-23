import { useEffect, useState } from "react";

import {
  FlaskConical,
  Play,
  ShieldAlert,
  ShieldCheck,
  Activity,
  AlertTriangle,
  Terminal,
  LoaderCircle,
  RotateCcw,
} from "lucide-react";

import {
  getSimulationScenarios,
  runSimulation,
} from "../services/api";

import type {
  SimulationScenario,
  SimulationResponse,
} from "../types/simulation";

const riskColors: Record<string, string> = {
  NORMAL: "text-emerald-400",
  LOW: "text-yellow-400",
  MEDIUM: "text-orange-400",
  HIGH: "text-red-400",
  CRITICAL: "text-red-500",
};

export default function Simulation() {
  const [scenarios, setScenarios] =
    useState<SimulationScenario[]>([]);

  const [selected, setSelected] =
    useState("conflicting_answers");

  const [result, setResult] =
    useState<SimulationResponse | null>(null);

  const [loading, setLoading] = useState(false);

  const [initialLoading, setInitialLoading] =
    useState(true);

  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    getSimulationScenarios()
      .then((data) => {
        if (active) {
          setScenarios(data.scenarios);
        }
      })
      .catch(() => {
        if (active) {
          setError("Unable to load simulation scenarios.");
        }
      })
      .finally(() => {
        if (active) {
          setInitialLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  async function handleSimulation() {
    setLoading(true);
    setError("");
    setResult(null);

    try {
      const data = await runSimulation(selected);
      setResult(data);
    } catch {
      setError(
        "Simulation failed. Check the DNSGuard backend."
      );
    } finally {
      setLoading(false);
    }
  }

  function resetSimulation() {
    setResult(null);
    setError("");
  }

  const riskClass = result
    ? riskColors[result.assessment.risk_level] ??
      "text-slate-300"
    : "text-slate-300";

  return (
    <div className="space-y-6">

      {/* Page Header */}
      <div className="flex items-center gap-4">
        <div className="rounded-xl bg-cyan-500/10 p-3">
          <FlaskConical
            size={30}
            className="text-cyan-400"
          />
        </div>

        <div>
          <h1 className="text-2xl font-bold text-white">
            Attack Simulation
          </h1>

          <p className="mt-1 text-sm text-slate-400">
            Interactive DNS threat detection laboratory
          </p>
        </div>
      </div>

      {/* Safety Notice */}
      <div className="flex items-start gap-3 rounded-xl border border-cyan-500/20 bg-cyan-500/5 p-4">
        <ShieldCheck
          size={22}
          className="shrink-0 text-cyan-400"
        />

        <div>
          <p className="font-semibold text-cyan-400">
            Controlled Simulation Mode
          </p>

          <p className="mt-1 text-sm text-slate-400">
            Synthetic DNS responses are evaluated using
            the DNSGuard detection and scoring engines.
            No real network packets are transmitted.
          </p>
        </div>
      </div>

      {/* Simulation Controls */}
      <section className="rounded-xl border border-slate-800 bg-slate-900 p-6">

        <h2 className="mb-4 text-lg font-semibold text-white">
          Configure Simulation
        </h2>

        <label
          htmlFor="simulation-scenario"
          className="mb-2 block text-sm text-slate-400"
        >
          Select DNS security scenario
        </label>

        <select
          id="simulation-scenario"
          value={selected}
          disabled={loading || initialLoading}
          onChange={(event) => {
            setSelected(event.target.value);
            setResult(null);
            setError("");
          }}
          className="w-full rounded-lg border border-slate-700 bg-slate-950 p-3 text-white"
        >
          {initialLoading && (
            <option value="">
              Loading scenarios...
            </option>
          )}

          {scenarios.map((scenario) => (
            <option
              key={scenario.id}
              value={scenario.id}
            >
              {scenario.name}
            </option>
          ))}
        </select>

        <div className="mt-4 flex flex-wrap gap-3">

          <button
            type="button"
            disabled={
              loading ||
              initialLoading ||
              scenarios.length === 0
            }
            onClick={handleSimulation}
            className="flex items-center gap-2 rounded-lg bg-cyan-500 px-5 py-3 font-semibold text-slate-950 hover:bg-cyan-400 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? (
              <LoaderCircle
                size={18}
                className="animate-spin"
              />
            ) : (
              <Play size={18} />
            )}

            {loading
              ? "Analyzing DNS response..."
              : "Run Simulation"}
          </button>

          <button
            type="button"
            onClick={resetSimulation}
            disabled={loading}
            className="flex items-center gap-2 rounded-lg border border-slate-700 px-5 py-3 text-slate-300 hover:bg-slate-800 disabled:opacity-50"
          >
            <RotateCcw size={18} />
            Reset
          </button>

        </div>
      </section>

      {/* Error Message */}
      {error && (
        <div
          role="alert"
          className="flex items-center gap-3 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-red-400"
        >
          <AlertTriangle size={20} />
          {error}
        </div>
      )}

      {/* Simulation Results */}
      {result && (
        <div className="space-y-6" aria-live="polite">

          <div className="grid gap-4 md:grid-cols-3">

            <div className="rounded-xl border border-slate-800 bg-slate-900 p-5">
              <Activity className="mb-3 text-cyan-400" />

              <p className="text-sm text-slate-400">
                Threat Score
              </p>

              <p className={`mt-2 text-4xl font-bold ${riskClass}`}>
                {result.assessment.threat_score}
                <span className="text-lg text-slate-500">
                  /100
                </span>
              </p>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-900 p-5">
              <ShieldAlert className="mb-3 text-orange-400" />

              <p className="text-sm text-slate-400">
                Risk Level
              </p>

              <p className={`mt-2 text-2xl font-bold ${riskClass}`}>
                {result.assessment.risk_level}
              </p>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-900 p-5">
              <AlertTriangle className="mb-3 text-red-400" />

              <p className="text-sm text-slate-400">
                Detected Alerts
              </p>

              <p className="mt-2 text-4xl font-bold text-white">
                {result.assessment.alert_count}
              </p>
            </div>

          </div>

          {/* Threat Score Progress */}
          <section className="rounded-xl border border-slate-800 bg-slate-900 p-6">

            <div className="mb-3 flex justify-between">
              <h2 className="font-semibold text-white">
                Threat Assessment
              </h2>

              <span className={riskClass}>
                {result.assessment.threat_score}%
              </span>
            </div>

            <div className="h-3 overflow-hidden rounded-full bg-slate-800">
              <div
                className={`h-full rounded-full transition-all duration-500 ${
                  result.assessment.threat_score >= 75
                    ? "bg-red-500"
                    : result.assessment.threat_score >= 25
                      ? "bg-orange-400"
                      : "bg-emerald-400"
                }`}
                style={{
                  width: `${result.assessment.threat_score}%`,
                }}
              />
            </div>

            <p className="mt-4 text-sm text-slate-400">
              {result.assessment.recommended_action}
            </p>

          </section>

          {/* Security Alerts */}
          <section className="rounded-xl border border-slate-800 bg-slate-900 p-6">

            <h2 className="mb-4 text-lg font-semibold text-white">
              Detected Security Rules
            </h2>

            {result.alerts.length === 0 ? (
              <div className="flex items-center gap-3 text-emerald-400">
                <ShieldCheck size={22} />
                No security anomalies detected.
              </div>
            ) : (
              <div className="space-y-3">
                {result.alerts.map((alert, index) => (
                  <div
                    key={`${alert.rule}-${index}`}
                    className="rounded-lg border border-slate-700 bg-slate-950 p-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">

                      <p className="break-all font-semibold text-white">
                        {alert.rule}
                      </p>

                      <span
                        className={`text-sm font-semibold ${
                          riskColors[alert.severity] ??
                          "text-slate-400"
                        }`}
                      >
                        {alert.severity}
                      </span>

                    </div>

                    <p className="mt-2 text-sm text-slate-400">
                      {alert.message}
                    </p>
                  </div>
                ))}
              </div>
            )}

          </section>

          {/* DNS Packet Evidence */}
          <section className="rounded-xl border border-slate-800 bg-slate-900 p-6">

            <div className="mb-4 flex items-center gap-2">
              <Terminal
                size={20}
                className="text-cyan-400"
              />

              <h2 className="text-lg font-semibold text-white">
                DNS Packet Evidence
              </h2>
            </div>

            <div className="grid gap-4 text-sm md:grid-cols-2">

              {[
                ["Domain", result.packet_evidence.domain],
                ["Transaction ID", result.packet_evidence.transaction_id],
                ["Source IP", result.packet_evidence.source_ip],
                ["Destination IP", result.packet_evidence.destination_ip],
                ["Tracking Status", result.packet_evidence.tracking.status],
                ["Latency", `${result.packet_evidence.tracking.latency_ms} ms`],
              ].map(([label, value]) => (
                <div
                  key={label}
                  className="rounded-lg bg-slate-950 p-3"
                >
                  <p className="text-slate-500">{label}</p>

                  <p className="mt-1 break-all font-medium text-white">
                    {value}
                  </p>
                </div>
              ))}

            </div>

            <details className="mt-4 rounded-lg border border-slate-700 bg-slate-950 p-4">

              <summary className="cursor-pointer text-sm font-medium text-cyan-400">
                View Raw Simulation Response
              </summary>

              <pre className="mt-4 overflow-x-auto text-xs text-emerald-400">
                {JSON.stringify(result, null, 2)}
              </pre>

            </details>

          </section>

          <p className="text-xs text-slate-500">
            {result.notice}
          </p>

        </div>
      )}

      {!result && !loading && !error && (
        <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-slate-700 p-12 text-center">

          <FlaskConical
            size={48}
            className="text-slate-600"
          />

          <h2 className="font-semibold text-slate-300">
            Ready for Simulation
          </h2>

          <p className="text-sm text-slate-500">
            Select a DNS scenario and run the detection engine.
          </p>

        </div>
      )}

    </div>
  );
}