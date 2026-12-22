
import { useEffect, useRef } from "react";
import type { DnsEvent } from "../../types/events";

interface Props {
  event: DnsEvent;
  onClose: () => void;
}

interface DetectionFinding {
  rule: string;
  severity: string;
  message: string;
}

const riskColors: Record<string, string> = {
  NORMAL: "bg-green-500/10 text-green-400",
  LOW: "bg-blue-500/10 text-blue-400",
  MEDIUM: "bg-yellow-500/10 text-yellow-400",
  HIGH: "bg-orange-500/10 text-orange-400",
  CRITICAL: "bg-red-500/10 text-red-400",
  NOT_ASSESSED: "bg-slate-700 text-slate-300",
};

const scoreColors: Record<string, string> = {
  NORMAL: "bg-green-500",
  LOW: "bg-blue-500",
  MEDIUM: "bg-yellow-500",
  HIGH: "bg-orange-500",
  CRITICAL: "bg-red-500",
};

function parseArray(value: unknown): unknown[] {
  if (value === null || value === undefined || value === "") {
    return [];
  }

  if (Array.isArray(value)) {
    return value;
  }

  if (typeof value === "string") {
    try {
      const parsed: unknown = JSON.parse(value);

      return Array.isArray(parsed)
        ? parsed
        : parsed === null
          ? []
          : [parsed];
    } catch {
      return [value];
    }
  }

  return [value];
}

function formatValue(value: unknown): string {
  if (value === null || value === undefined || value === "") {
    return "-";
  }

  if (typeof value === "object") {
    return JSON.stringify(value);
  }

  return String(value);
}

function getFindings(value: unknown): DetectionFinding[] {
  return parseArray(value).map((item) => {
    if (typeof item === "object" && item !== null) {
      const finding = item as Record<string, unknown>;

      return {
        rule: String(finding.rule ?? "UNKNOWN_RULE"),
        severity: String(
          finding.severity ?? "UNKNOWN"
        ).toUpperCase(),
        message: String(
          finding.message ?? "No description available."
        ),
      };
    }

    return {
      rule: "DETECTION_FINDING",
      severity: "UNKNOWN",
      message: String(item),
    };
  });
}

function DetailField({
  label,
  value,
}: {
  label: string;
  value: unknown;
}) {
  return (
    <div className="rounded-lg border border-slate-800 bg-slate-950 p-4">
      <p className="mb-2 text-xs uppercase tracking-wide text-slate-400">
        {label}
      </p>

      <p className="break-all text-sm font-medium text-slate-100">
        {formatValue(value)}
      </p>
    </div>
  );
}

export default function DnsEventDetails({
  event,
  onClose,
}: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;

    if (!dialog) return;

    dialog.showModal();

    return () => {
      if (dialog.open) dialog.close();
    };
  }, []);

  const risk = String(
    event.risk_level ?? "UNKNOWN"
  ).toUpperCase();

  const score =
    typeof event.threat_score === "number" &&
    Number.isFinite(event.threat_score)
      ? event.threat_score
      : null;

  const progress =
    score === null
      ? 0
      : Math.min(100, Math.max(0, score));

  const answers = parseArray(event.answers);
  const ttlValues = parseArray(event.ttl);

  const allFindings = [
    ...getFindings(event.alerts),
    ...getFindings(event.reasons),
  ];

  const findings = Array.from(
    new Map(
      allFindings.map((finding) => [
        JSON.stringify(finding),
        finding,
      ])
    ).values()
  );

  const responseCodes: Record<number, string> = {
    0: "NOERROR",
    1: "FORMERR",
    2: "SERVFAIL",
    3: "NXDOMAIN",
    4: "NOTIMP",
    5: "REFUSED",
  };

  const responseCode =
    event.response_code === null ||
    event.response_code === undefined
      ? "-"
      : `${event.response_code} — ${
          responseCodes[event.response_code] ?? "UNKNOWN"
        }`;

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="dns-event-title"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      className="fixed inset-0 m-auto max-h-[90vh] w-[95%] max-w-4xl overflow-y-auto rounded-2xl border border-slate-700 bg-slate-900 p-6 text-slate-100 shadow-2xl backdrop:bg-black/80"
    >
      <div className="mb-6 flex items-start justify-between gap-4 border-b border-slate-800 pb-5">
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-blue-400">
            DNSGuard AI 2027
          </p>

          <h2
            id="dns-event-title"
            className="text-2xl font-bold"
          >
            DNS Event Investigation
          </h2>

          <p className="mt-2 text-sm text-slate-400">
            Network security event analysis
          </p>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="rounded-lg border border-slate-700 bg-slate-800 px-4 py-2 text-sm hover:bg-slate-700"
        >
          Close
        </button>
      </div>

      <div className="mb-6 rounded-xl border border-slate-800 bg-slate-950 p-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs uppercase text-slate-400">
              Investigated Domain
            </p>

            <h3 className="mt-2 break-all text-xl font-semibold text-blue-400">
              {event.domain || "-"}
            </h3>
          </div>

          <span
            className={`rounded-full px-4 py-2 text-xs font-semibold ${
              riskColors[risk] ??
              "bg-slate-700 text-slate-300"
            }`}
          >
            {risk.replaceAll("_", " ")}
          </span>
        </div>

        <div className="mt-6">
          <p className="text-sm text-slate-400">
            Threat Score
          </p>

          <div className="mt-2 flex items-end gap-2">
            <span className="text-3xl font-bold">
              {score ?? "-"}
            </span>

            {score !== null && (
              <span className="pb-1 text-sm text-slate-400">
                / 100
              </span>
            )}
          </div>

          <div
            className="mt-3 h-3 overflow-hidden rounded-full bg-slate-800"
            role={score !== null ? "progressbar" : undefined}
            aria-label="Threat score"
            aria-valuemin={score !== null ? 0 : undefined}
            aria-valuemax={score !== null ? 100 : undefined}
            aria-valuenow={score !== null ? progress : undefined}
          >
            <div
              className={`h-full rounded-full transition-all ${
                scoreColors[risk] ?? "bg-slate-500"
              }`}
              style={{ width: `${progress}%` }}
            />
          </div>

          {score === null && (
            <p className="mt-2 text-xs text-slate-400">
              This event has not received a threat score.
            </p>
          )}
        </div>
      </div>

      <h3 className="mb-4 text-lg font-semibold">
        Event Information
      </h3>

      <div className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <DetailField label="Event ID" value={event.id} />

        <DetailField
          label="Timestamp"
          value={new Date(event.timestamp).toLocaleString()}
        />

        <DetailField label="Event Type" value={event.event} />

        <DetailField label="Packet Type" value={event.packet_type} />

        <DetailField label="Client IP" value={event.client} />

        <DetailField label="DNS Server" value={event.server} />

        <DetailField label="Source IP" value={event.source_ip} />

        <DetailField
          label="Destination IP"
          value={event.destination_ip}
        />

        <DetailField
          label="Transaction ID"
          value={event.transaction_id}
        />

        <DetailField
          label="Assessment Status"
          value={event.assessment_status}
        />

        <DetailField
          label="Response Code"
          value={responseCode}
        />

        <DetailField label="Risk Level" value={risk} />
      </div>

      <h3 className="mb-4 text-lg font-semibold">
        DNS Response Information
      </h3>

      <div className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
        <DetailField
          label="DNS Answers"
          value={
            answers.length
              ? answers.map(formatValue).join(", ")
              : "No answers recorded"
          }
        />

        <DetailField
          label="Time To Live (TTL)"
          value={
            ttlValues.length
              ? ttlValues
                  .map((value) => `${formatValue(value)} seconds`)
                  .join(", ")
              : "Not available"
          }
        />
      </div>

      <h3 className="mb-4 text-lg font-semibold">
        Security Detection Findings
      </h3>

      {findings.length === 0 ? (
        <div className="mb-6 rounded-lg border border-slate-700 bg-slate-800/50 p-4">
          <p className="text-sm text-slate-300">
            {event.assessment_status === "ASSESSED"
              ? "No security detection findings recorded."
              : "Security assessment is not available for this event."}
          </p>
        </div>
      ) : (
        <div className="mb-6 space-y-3">
          {findings.map((finding, index) => (
            <div
              key={`${finding.rule}-${index}`}
              className="rounded-xl border border-slate-700 bg-slate-950 p-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h4 className="break-all text-sm font-semibold text-slate-100">
                  {finding.rule}
                </h4>

                <span
                  className={`rounded-full px-3 py-1 text-xs font-medium ${
                    riskColors[finding.severity] ??
                    "bg-slate-700 text-slate-300"
                  }`}
                >
                  {finding.severity}
                </span>
              </div>

              <p className="mt-3 text-sm leading-relaxed text-slate-400">
                {finding.message}
              </p>
            </div>
          ))}
        </div>
      )}

      <details className="rounded-xl border border-slate-700 bg-slate-950 p-4">
        <summary className="cursor-pointer text-sm font-semibold text-blue-400">
          View Raw JSON Evidence
        </summary>

        <pre className="mt-4 overflow-x-auto whitespace-pre-wrap break-all text-xs leading-relaxed text-slate-300">
          {JSON.stringify(event, null, 2)}
        </pre>
      </details>

      <div className="mt-6 border-t border-slate-800 pt-4 text-center text-xs text-slate-500">
        DNSGuard AI 2027 | Security Operations Center
      </div>
    </dialog>
  );
}
