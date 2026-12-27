"use client";

import {
    LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
    ResponsiveContainer, BarChart, Bar, Cell
} from 'recharts';
import { Sgpa, Score } from '@/lib/data';
import { CHART_ACCENT, CHART_AXIS, CHART_GRID, SERIES, TOOLTIP } from '@/lib/chartTheme';
import { gradeColor } from '@/lib/grades';

export function SgpaChart({ data }: { data: Sgpa[] }) {
    const sorted = [...data].sort((a, b) => Number(a.semester) - Number(b.semester));
    const chartData = sorted.map(d => ({
        name: `S${d.semester}`,
        SGPA: d.sgpa > 0 ? d.sgpa : null,
    })).filter(d => d.SGPA !== null);

    return (
        <div className="h-[240px] w-full">
            <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0}>
                <LineChart data={chartData} margin={{ top: 8, right: 16, left: 0, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke={CHART_GRID} vertical={false} />
                    <XAxis dataKey="name" stroke={CHART_AXIS} tickLine={false} axisLine={false} tick={{ fontSize: 12 }} />
                    <YAxis
                        stroke={CHART_AXIS}
                        tickLine={false}
                        axisLine={false}
                        // Snap the floor to a 0.5 step so ticks read 8.5 / 9 / 9.5 / 10, not 8.67 / 9.02 / 9.37.
                        domain={[(dataMin: number) => Math.max(0, Math.floor((dataMin - 0.25) * 2) / 2), 10]}
                        allowDecimals
                        tickFormatter={(v: number) => (Number.isInteger(v) ? String(v) : v.toFixed(1))}
                        tick={{ fontSize: 12 }}
                    />
                    <Tooltip
                        {...TOOLTIP}
                    />
                    <Line
                        type="monotone"
                        dataKey="SGPA"
                        stroke={CHART_ACCENT}
                        strokeWidth={2.5}
                        dot={{ r: 4, fill: CHART_ACCENT, strokeWidth: 2, stroke: 'var(--surface)' }}
                        activeDot={{ r: 6, fill: CHART_ACCENT, stroke: 'var(--surface)', strokeWidth: 2 }}
                        connectNulls={false}
                    />
                </LineChart>
            </ResponsiveContainer>
        </div>
    );
}

export function SubjectPerformanceChart({ scores }: { scores: Score[] }) {
    const sortedAll = [...scores].sort((a, b) => Number(a.semester) - Number(b.semester));
    const recentScores = sortedAll.slice(-10);
    const chartData = recentScores
        .filter(s => s.marks !== null && s.marks !== undefined && s.marks !== '')
        .map(s => ({
            name: s.subject_code,
            marks: Number(s.marks),
            grade: s.grade,
        }));

    if (!chartData.length) return null;

    return (
        <div className="h-[240px] w-full">
            <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0}>
                <BarChart data={chartData} margin={{ top: 8, right: 16, left: 0, bottom: 48 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke={CHART_GRID} vertical={false} />
                    <XAxis
                        dataKey="name"
                        stroke={CHART_AXIS}
                        tickLine={false}
                        axisLine={false}
                        angle={-40}
                        textAnchor="end"
                        height={60}
                        interval={0}
                        tick={{ fontSize: 11 }}
                    />
                    <YAxis domain={[0, 10]} stroke={CHART_AXIS} tickLine={false} axisLine={false} tick={{ fontSize: 12 }} />
                    <Tooltip
                        {...TOOLTIP}
                        formatter={(value: unknown, _: unknown, props: { payload?: { grade: string } }) => [
                            `${value} (${props.payload?.grade ?? ''})`,
                            'GPA',
                        ]}
                    />
                    <Bar dataKey="marks" radius={[4, 4, 0, 0]} maxBarSize={40}>
                        {chartData.map((d, i) => (
                            <Cell key={`cell-${i}`} fill={gradeColor(d.grade)} />
                        ))}
                    </Bar>
                </BarChart>
            </ResponsiveContainer>
        </div>
    );
}

// Generic line chart for analytics
export function AnalyticsLineChart({ data, dataKey, xKey, color = CHART_ACCENT }: {
    data: Record<string, unknown>[];
    dataKey: string;
    xKey: string;
    color?: string;
}) {
    return (
        <div className="h-[240px] w-full">
            <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0}>
                <LineChart data={data} margin={{ top: 8, right: 16, left: 0, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke={CHART_GRID} vertical={false} />
                    <XAxis dataKey={xKey} stroke={CHART_AXIS} tickLine={false} axisLine={false} tick={{ fontSize: 12 }} />
                    <YAxis stroke={CHART_AXIS} tickLine={false} axisLine={false} tick={{ fontSize: 12 }} />
                    <Tooltip {...TOOLTIP} />
                    <Line
                        type="monotone"
                        dataKey={dataKey}
                        stroke={color}
                        strokeWidth={2.5}
                        dot={{ r: 4, fill: color, strokeWidth: 2, stroke: 'var(--surface)' }}
                        activeDot={{ r: 6, fill: color, stroke: 'var(--surface)', strokeWidth: 2 }}
                    />
                </LineChart>
            </ResponsiveContainer>
        </div>
    );
}

// Horizontal bar chart for department performance
export function DeptBarChart({ data }: {
    data: { name: string; avg: number; max: number }[];
}) {
    return (
        <div style={{ height: `${Math.max(data.length * 36 + 40, 200)}px`, width: '100%' }}>
            <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0}>
                <BarChart
                    data={data}
                    layout="vertical"
                    margin={{ top: 0, right: 48, left: 48, bottom: 0 }}
                    barCategoryGap="30%"
                >
                    <CartesianGrid strokeDasharray="3 3" stroke={CHART_GRID} horizontal={false} />
                    <XAxis type="number" domain={[0, 10]} stroke={CHART_AXIS} tickLine={false} axisLine={false} tick={{ fontSize: 11 }} />
                    <YAxis dataKey="name" type="category" stroke={CHART_AXIS} tickLine={false} axisLine={false} tick={{ fontSize: 11 }} width={48} />
                    <Tooltip {...TOOLTIP} />
                    <Bar dataKey="avg" name="Avg CGPA" fill={CHART_ACCENT} radius={[0, 4, 4, 0]} maxBarSize={20} />
                    <Bar dataKey="max" name="Highest CGPA" fill={SERIES[2]} radius={[0, 4, 4, 0]} maxBarSize={20} />
                </BarChart>
            </ResponsiveContainer>
        </div>
    );
}

// Histogram bar chart
export function HistogramChart({ data }: {
    data: { range: string; count: number; color: string }[];
}) {
    return (
        <div className="h-[240px] w-full">
            <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0}>
                <BarChart data={data} margin={{ top: 16, right: 16, left: 0, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke={CHART_GRID} vertical={false} />
                    <XAxis dataKey="range" stroke={CHART_AXIS} tickLine={false} axisLine={false} tick={{ fontSize: 12 }} />
                    <YAxis stroke={CHART_AXIS} tickLine={false} axisLine={false} tick={{ fontSize: 12 }} />
                    <Tooltip {...TOOLTIP} />
                    <Bar dataKey="count" name="Students" radius={[4, 4, 0, 0]} maxBarSize={56}>
                        {data.map((entry, i) => (
                            <Cell key={`cell-${i}`} fill={entry.color} />
                        ))}
                    </Bar>
                </BarChart>
            </ResponsiveContainer>
        </div>
    );
}
