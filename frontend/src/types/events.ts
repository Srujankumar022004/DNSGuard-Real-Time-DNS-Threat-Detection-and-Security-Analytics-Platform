
export interface DnsEvent {
  id: number;
  timestamp: string;
  event: string;
  domain: string;
  transaction_id: number;
  client: string;
  server: string;
  answers: string | string[] | null;
  ttl: number | string | number[] | null;
  reasons: string | unknown[] | null;
  threat_score: number | null;
  risk_level: string | null;
  assessment_status: string;
  alerts: string | unknown[] | null;
  packet_type: string;
  source_ip: string;
  destination_ip: string;
  response_code: number | null;
}

export interface DnsEventsResponse {
  status: string;
  total_events: number;
  returned_events: number;
  limit: number;
  offset: number;
  events: DnsEvent[];
}
