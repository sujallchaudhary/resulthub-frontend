'use client';

import { useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { backend, fmtNum, fmtTime, useAdminQuery, type Traffic, type TrafficDay } from '../api';
import { Badge, Button, Callout, Empty, ErrorBox, Field, PageHeader, Panel, Select, Spinner, Table } from '../ui';
import { CHART_AXIS, CHART_GRID, SERIES, TOOLTIP } from '@/lib/chartTheme';
import { DEFAULT_RATES, siteCost, siteCostUncached, type CostRates } from '@/lib/hostingCost';

const K_RATES = 'rh_admin_cost_rates';
const DAYS_PER_MONTH = 30;
type Report = Extract<Traffic, { configured: true }>;

const RATE_FIELDS: { key: keyof CostRates; label: string; hint: string }[] = [
    { key: 'perGb', label: 'Data transfer, $ per GB', hint: 'Amplify: 0.15' },
    { key: 'perMillionRequests', label: 'Requests, $ per million', hint: 'Amplify: 0.30' },
    { key: 'perGbHour', label: 'Compute, $ per GB-hour', hint: 'Amplify: 0.20' },
    { key: 'renderMs', label: 'Average render time, ms', hint: 'A guess. Amplify’s metrics show the real one.' },
    { key: 'memoryGb', label: 'Memory per render, GB', hint: 'A guess' },
    { key: 'fixedMonthly', label: 'Fixed bills, $ per month', hint: 'API server, database, plans' },
];

const money = (n: number) => `$${n.toFixed(n > 0 && n < 1 ? 3 : 2)}`;
const size = (bytes: number) => (bytes >= 1e9 ? `${(bytes / 1e9).toFixed(2)} GB` : `${(bytes / 1e6).toFixed(1)} MB`);
const edgeShare = (total: number, origin: number) => (total ? `${(((total - origin) / total) * 100).toFixed(1)}%` : '–');
const day = (date: string) => new Date(`${date}T00:00:00Z`).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', timeZone: 'UTC' });
const sum = (days: TrafficDay[], pick: (d: TrafficDay) => number) => days.reduce((t, d) => t + pick(d), 0);

function loadRates(): CostRates {
    try { return { ...DEFAULT_RATES, ...JSON.parse(localStorage.getItem(K_RATES) ?? '{}') }; } catch { return DEFAULT_RATES; }
}

function Stat({ label, value, note }: { label: string; value: string; note: string }) {
    return (
        <div className="card p-4">
            <p className="section-label">{label}</p>
            <p className="text-2xl font-bold tabular-nums mt-1" style={{ color: 'var(--text-primary)' }}>{value}</p>
            <p className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>{note}</p>
        </div>
    );
}

function ReportView({ report, rates }: { report: Report; rates: CostRates }) {
    const { daily, routes, errors } = report;
    // Today isn't over, so averages leave it out.
    const full = daily.slice(0, -1);
    const requests = sum(daily, d => d.site.requests + d.api.requests);
    const origin = sum(daily, d => d.site.origin_requests + d.api.origin_requests);
    const monthly = (sum(full, d => siteCost(d.site, rates)) / full.length) * DAYS_PER_MONTH + rates.fixedMonthly;
    const saved = sum(daily, d => siteCostUncached(d.site, rates) - siteCost(d.site, rates));
    const chart = daily.map(d => {
        const reached = d.site.origin_requests + d.api.origin_requests;
        return { date: day(d.date), Cloudflare: d.site.requests + d.api.requests - reached, 'Your servers': reached };
    });

    return (
        <>
            <div className="grid gap-4 grid-cols-2 xl:grid-cols-4">
                <Stat label="Estimated bill" value={`${money(monthly)}/mo`} note="At the daily average of this period, plus fixed bills" />
                <Stat label="Saved by caching" value={money(saved)} note={`Website, last ${daily.length} days`} />
                <Stat label="Served by Cloudflare" value={edgeShare(requests, origin)} note={`${fmtNum(origin)} of ${fmtNum(requests)} requests reached your servers`} />
                <Stat label="Server errors, 24 h" value={errors ? fmtNum(errors.site + errors.api) : '–'}
                    note={errors ? `Website ${fmtNum(errors.site)} · API ${fmtNum(errors.api)}` : 'Cloudflare didn’t return this'} />
            </div>

            <Panel title="Requests per day" subtitle="The lower the part that reaches your servers, the lower the bill.">
                <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={chart} margin={{ top: 4, right: 4, left: 0, bottom: 0 }}>
                            <CartesianGrid stroke={CHART_GRID} vertical={false} />
                            <XAxis dataKey="date" tick={{ fill: CHART_AXIS, fontSize: 12 }} tickLine={false} axisLine={false} minTickGap={16} />
                            <YAxis tick={{ fill: CHART_AXIS, fontSize: 12 }} tickLine={false} axisLine={false} width={56} tickFormatter={(v: number) => fmtNum(v)} />
                            <Tooltip {...TOOLTIP} formatter={(v) => fmtNum(Number(v))} />
                            <Legend wrapperStyle={{ fontSize: 12 }} />
                            <Bar dataKey="Your servers" stackId="r" fill={SERIES[1]} isAnimationActive={false} />
                            <Bar dataKey="Cloudflare" stackId="r" fill={SERIES[0]} isAnimationActive={false} />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </Panel>

            <Panel title="Daily cost log" subtitle="Days are UTC (5:30 am to 5:30 am IST). Cost covers the website; the API runs on your own server, so add it as a fixed bill.">
                <Table compact>
                    <thead><tr>
                        <th className="text-left">Day</th><th className="text-right">Website requests</th><th className="text-right">From Cloudflare</th>
                        <th className="text-right">Website data from server</th><th className="text-right">Website cost</th>
                        <th className="text-right">API requests</th><th className="text-right">From Cloudflare</th>
                    </tr></thead>
                    <tbody>{[...daily].reverse().map((d, i) => (
                        <tr key={d.date} className="tabular-nums">
                            <td className="whitespace-nowrap">{day(d.date)}{i === 0 && <span style={{ color: 'var(--text-muted)' }}> so far</span>}</td>
                            <td className="text-right">{fmtNum(d.site.requests)}</td>
                            <td className="text-right">{edgeShare(d.site.requests, d.site.origin_requests)}</td>
                            <td className="text-right">{size(d.site.origin_bytes)}</td>
                            <td className="text-right font-semibold">{money(siteCost(d.site, rates))}</td>
                            <td className="text-right">{fmtNum(d.api.requests)}</td>
                            <td className="text-right">{edgeShare(d.api.requests, d.api.origin_requests)}</td>
                        </tr>
                    ))}</tbody>
                </Table>
            </Panel>

            <Panel title="What reaches your servers" subtitle="Last 24 hours, busiest first. A page near the top that rarely changes is worth caching better.">
                {!routes ? <Empty>Cloudflare didn’t return this. Try Refresh.</Empty> : routes.length === 0 ? <Empty>Nothing in the last 24 hours.</Empty> : (
                    <Table compact>
                        <thead><tr><th className="text-left">Route</th><th className="text-left">Service</th><th className="text-right">Requests</th><th className="text-right">Data</th></tr></thead>
                        <tbody>{routes.map(r => (
                            <tr key={`${r.service} ${r.route}`} className="tabular-nums">
                                <td className="mono">{r.route}</td>
                                <td><Badge tone={r.service === 'site' ? 'accent' : 'neutral'}>{r.service === 'site' ? 'Website' : 'API'}</Badge></td>
                                <td className="text-right">{fmtNum(r.requests)}</td>
                                <td className="text-right">{size(r.bytes)}</td>
                            </tr>
                        ))}</tbody>
                    </Table>
                )}
            </Panel>
        </>
    );
}

export function TrafficPanel() {
    const [days, setDays] = useState('7');
    const [rates, setRates] = useState(loadRates);
    const q = useAdminQuery(() => backend.traffic(Number(days)), [days]);

    const saveRates = (next: CostRates) => {
        setRates(next);
        try { localStorage.setItem(K_RATES, JSON.stringify(next)); } catch { /* the page still works without saving */ }
    };

    return (
        <div className="space-y-5">
            <PageHeader title="Traffic & cost" description="Whole site, all colleges. Counts are Cloudflare’s estimates, and costs are worked out from the prices below."
                actions={<>
                    {q.data?.configured && <span className="text-xs" style={{ color: 'var(--text-muted)' }}>as of {fmtTime(q.data.generated_at)}</span>}
                    <Select ariaLabel="Period" value={days} onChange={setDays} options={[{ value: '7', label: 'Last 7 days' }, { value: '30', label: 'Last 30 days' }]} />
                    <Button onClick={q.reload} loading={q.loading && !!q.data}><RefreshCw size={12} /> Refresh</Button>
                </>} />

            {q.error && <ErrorBox error={q.error} onRetry={q.reload} />}
            {!q.data && q.loading && <Spinner label="Asking Cloudflare…" />}
            {q.data && !q.data.configured && (
                <Callout tone="warning" title="Cloudflare isn’t connected">
                    Set <code className="mono">CLOUDFLARE_ZONE_ID</code> and <code className="mono">CLOUDFLARE_API_TOKEN</code> in the backend’s <code className="mono">.env</code> and
                    restart it. The token needs Zone → Analytics → Read, plus Zone → Cache Purge for automatic cache clearing.
                </Callout>
            )}
            {q.data?.configured && <ReportView report={q.data} rates={rates} />}

            <Panel title="Prices" subtitle="Defaults are AWS Amplify’s pay-as-you-go prices without the free tier. Change them to match your bill; saved in this browser."
                actions={<Button size="sm" onClick={() => saveRates(DEFAULT_RATES)}>Reset</Button>}>
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {RATE_FIELDS.map(f => (
                        <Field key={f.key} label={f.label} hint={f.hint}>
                            <input className="input" type="number" min={0} step="any" value={rates[f.key]}
                                onChange={e => saveRates({ ...rates, [f.key]: Math.max(0, Number(e.target.value) || 0) })} />
                        </Field>
                    ))}
                </div>
            </Panel>
        </div>
    );
}
