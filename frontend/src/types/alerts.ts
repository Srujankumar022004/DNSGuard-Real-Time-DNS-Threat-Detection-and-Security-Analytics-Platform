
import type { DnsEvent } from "./events";

export type SecurityAlert = DnsEvent;

export interface SecurityAlertsResponse {
  status: string;
  total_alerts: number;
  returned_alerts: number;
  limit: number;
  offset: number;
  alerts: SecurityAlert[];
}
