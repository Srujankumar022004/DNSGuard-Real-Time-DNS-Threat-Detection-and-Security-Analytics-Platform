
import axios from "axios";

import type {
  AnalyticsOverview,
  OverviewResponse,
} from "../types/analytics";

import type {
  DnsEventsResponse,
} from "../types/events";

import type {
  SecurityAlertsResponse,
} from "../types/alerts";

import type {
  SimulationScenariosResponse,
  SimulationResponse,
} from "../types/simulation";

const api = axios.create({
  baseURL: "/api",
  timeout: 10000,
  headers: {
    "Content-Type": "application/json",
  },
});

// Analytics Overview
export const getOverview =
  async (): Promise<AnalyticsOverview> => {
    const response = await api.get<OverviewResponse>(
      "/analytics/overview"
    );

    if (response.data.status !== "success") {
      throw new Error("Failed to fetch analytics");
    }

    return response.data.overview;
  };

// DNS Event Records
export const getDnsEvents = async (
  limit: number = 50,
  offset: number = 0
): Promise<DnsEventsResponse> => {
  const response = await api.get<DnsEventsResponse>(
    "/events",
    {
      params: {
        limit,
        offset,
      },
    }
  );

  const data = response.data;

  if (data.status !== "success") {
    throw new Error("Failed to fetch DNS events");
  }

  if (!Array.isArray(data.events)) {
    throw new Error("Invalid DNS events array");
  }

  if (
    typeof data.total_events !== "number" ||
    !Number.isFinite(data.total_events) ||
    data.total_events < 0
  ) {
    throw new Error("Invalid or missing total_events");
  }

  return data;
};

// Security Alerts API
export const getSecurityAlerts = async (
  limit: number = 10,
  offset: number = 0
): Promise<SecurityAlertsResponse> => {
  const response = await api.get<SecurityAlertsResponse>(
    "/alerts",
    {
      params: {
        limit,
        offset,
      },
    }
  );

  const data = response.data;

  if (data.status !== "success") {
    throw new Error("Failed to fetch security alerts");
  }

  if (!Array.isArray(data.alerts)) {
    throw new Error("Invalid security alerts array");
  }

  if (
    !Number.isInteger(data.total_alerts) ||
    data.total_alerts < 0
  ) {
    throw new Error("Invalid or missing total_alerts");
  }

  return data;
};


// DNS Simulation Scenarios
export const getSimulationScenarios =
  async (): Promise<SimulationScenariosResponse> => {
    const response =
      await api.get<SimulationScenariosResponse>(
        "/simulation/scenarios"
      );

    return response.data;
  };

// Run DNS Security Simulation
export const runSimulation = async (
  scenario: string
): Promise<SimulationResponse> => {
  const response =
    await api.post<SimulationResponse>(
      "/simulation/run",
      { scenario }
    );

  if (response.data.status !== "success") {
    throw new Error("DNS simulation failed");
  }

  return response.data;
};
export default api;
