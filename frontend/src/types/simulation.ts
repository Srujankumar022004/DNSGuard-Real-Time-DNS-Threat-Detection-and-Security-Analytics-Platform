export interface SimulationScenario {
  id: string;
  name: string;
}

export interface SimulationScenariosResponse {
  mode: string;
  scenarios: SimulationScenario[];
}

export interface SimulationAlert {
  rule: string;
  severity: string;
  domain: string;
  source_ip: string;
  message: string;
}

export interface SimulationAssessment {
  timestamp: string;
  threat_score: number;
  risk_level: string;
  alert_count: number;
  unique_rule_count: number;
  severity_counts: Record<string, number>;
  triggered_rules: {
    rule: string;
    severity: string;
    points: number;
  }[];
  recommended_action: string;
}

export interface SimulationResponse {
  status: string;
  mode: string;
  scenario: string;
  scenario_name: string;
  packet_evidence: {
    packet_type: string;
    domain: string;
    transaction_id: number;
    source_ip: string;
    destination_ip: string;
    answers: {
      ip: string;
      ttl: number;
    }[];
    tracking: {
      status: string;
      latency_ms: number;
    };
    response_code: number;
  };
  alerts: SimulationAlert[];
  assessment: SimulationAssessment;
  security_alert_generated: boolean;
  notice: string;
}