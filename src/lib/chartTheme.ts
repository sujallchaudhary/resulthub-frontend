// One look for every Recharts chart. All values are CSS variables, so charts follow the
// light/dark theme and college accent without re-rendering (see globals.css).
import type { CSSProperties } from 'react';

export const CHART_GRID = 'var(--chart-grid)';
export const CHART_AXIS = 'var(--chart-axis)';
export const CHART_ACCENT = 'var(--accent)';

export const SERIES = Array.from({ length: 10 }, (_, i) => `var(--series-${i + 1})`);

export const TOOLTIP: {
    contentStyle: CSSProperties; labelStyle: CSSProperties; itemStyle: CSSProperties; cursor: { fill: string; stroke: string };
} = {
    contentStyle: {
        backgroundColor: 'var(--surface-elevated)',
        border: '1px solid var(--border-strong)',
        borderRadius: 8,
        boxShadow: 'var(--shadow-md)',
        color: 'var(--text-primary)',
        fontSize: 13,
    },
    labelStyle: { color: 'var(--text-primary)', fontWeight: 600 },
    itemStyle: { color: 'var(--text-primary)' },
    cursor: { fill: 'var(--chart-cursor)', stroke: 'var(--chart-grid)' },
};
