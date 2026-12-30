import type { TrafficSide } from '@/components/admin/api';

/** What the website's host charges, in USD. Editable on the admin Traffic & cost page. */
export interface CostRates {
    perGb: number;
    perMillionRequests: number;
    perGbHour: number;
    /** Average time one page render takes, and the memory it runs with. */
    renderMs: number;
    memoryGb: number;
    /** Fixed bills: the API server, database, plans. */
    fixedMonthly: number;
}

/** AWS Amplify Hosting pay-as-you-go prices, Dec 2026, before any free tier. */
export const DEFAULT_RATES: CostRates = {
    perGb: 0.15, perMillionRequests: 0.3, perGbHour: 0.2, renderMs: 200, memoryGb: 1, fixedMonthly: 0,
};

const MS_PER_HOUR = 3_600_000;

export function usageCost(requests: number, bytes: number, r: CostRates): number {
    return (bytes / 1e9) * r.perGb
        + (requests / 1e6) * r.perMillionRequests
        + ((requests * r.renderMs) / MS_PER_HOUR) * r.memoryGb * r.perGbHour;
}

/** What the website cost, and what it would have cost with nothing served by Cloudflare. */
export const siteCost = (s: TrafficSide, r: CostRates) => usageCost(s.origin_requests, s.origin_bytes, r);
export const siteCostUncached = (s: TrafficSide, r: CostRates) => usageCost(s.requests, s.bytes, r);
