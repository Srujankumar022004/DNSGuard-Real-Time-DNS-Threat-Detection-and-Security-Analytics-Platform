export interface AnalyticsOverview {
    total_events: number;
    total_queries: number;
    total_responses: number;
    assessed_events: number;
    suspicious_events: number;
    critical_events: number;
    unique_domains: number;
    average_threat_score: number;
    highest_threat_score: number;
}

export interface OverviewResponse {
    status: string;
    overview: AnalyticsOverview;
}