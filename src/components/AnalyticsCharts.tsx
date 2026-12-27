"use client";

import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
    PieChart, Pie, Cell, LineChart, Line, AreaChart, Area
} from 'recharts';
import { CHART_ACCENT, CHART_AXIS, CHART_GRID, SERIES, TOOLTIP } from '@/lib/chartTheme';
import { GRADE_ORDER, gradeColor, normalizeGrade } from '@/lib/grades';

const fmt2 = (v: number) => (Number.isInteger(v) ? String(v) : v.toFixed(2));

export function DepartmentComparisonChart({ data }: { data: any[] }) {
    const sortedData = [...data].sort((a, b) => b.AverageCGPA - a.AverageCGPA);
    return (
        <div className="h-[400px] w-full">
            <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0}>
                <BarChart data={sortedData} margin={{ top: 20, right: 30, left: 0, bottom: 20 }} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" stroke={CHART_GRID} horizontal={false} />
                    <XAxis type="number" domain={[0, 10]} stroke={CHART_AXIS} fontSize={12} />
                    <YAxis dataKey="Name" type="category" stroke={CHART_AXIS} width={60} fontSize={12} />
                    <Tooltip {...TOOLTIP} />
                    <Legend wrapperStyle={{ paddingTop: '10px' }} />
                    <Bar dataKey="highestCGPA" name="Highest" fill={SERIES[2]} radius={[0, 4, 4, 0]} barSize={8} />
                    <Bar dataKey="AverageCGPA" name="Average" fill={CHART_ACCENT} radius={[0, 4, 4, 0]} barSize={8} />
                    <Bar dataKey="lowestCGPA" name="Lowest" fill={SERIES[6]} radius={[0, 4, 4, 0]} barSize={8} />
                </BarChart>
            </ResponsiveContainer>
        </div>
    );
}

export function BranchSizeChart({ data }: { data: any[] }) {
    const chartData = data.map(d => ({ name: d.Name, value: d.branchSize })).sort((a, b) => b.value - a.value).slice(0, 15); // limit to top 15 for pie clarity
    return (
        <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0}>
                <PieChart>
                    <Pie data={chartData} cx="50%" cy="50%" innerRadius={60} outerRadius={90} paddingAngle={2} dataKey="value" stroke="none">
                        {chartData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={SERIES[index % SERIES.length]} />
                        ))}
                    </Pie>
                    <Tooltip {...TOOLTIP} formatter={(value: any, name: any) => [`${value} Students`, name]} />
                </PieChart>
            </ResponsiveContainer>
        </div>
    );
}

export function CgpaDistributionChart({ data }: { data: any[] }) {
    return (
        <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0}>
                <BarChart data={data} margin={{ top: 20, right: 30, left: 0, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke={CHART_GRID} vertical={false} />
                    <XAxis dataKey="range" stroke={CHART_AXIS} fontSize={12} />
                    <YAxis stroke={CHART_AXIS} fontSize={12} />
                    <Tooltip {...TOOLTIP} />
                    <Bar dataKey="count" name="Students" fill={CHART_ACCENT} radius={[4, 4, 0, 0]}>
                        {data.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={SERIES[index % SERIES.length]} />
                        ))}
                    </Bar>
                </BarChart>
            </ResponsiveContainer>
        </div>
    );
}

export function GradeDistributionChart({ data }: { data: Record<string, number> }) {
    const merged: Record<string, number> = {};
    for (const [k, v] of Object.entries(data)) {
        const g = normalizeGrade(k);
        if (!g || g === 'RL') continue;
        merged[g] = (merged[g] || 0) + v;
    }
    const rank = (g: string) => { const i = GRADE_ORDER.indexOf(g); return i === -1 ? GRADE_ORDER.length : i; };
    const chartData = Object.entries(merged).map(([name, value]) => ({ name, value })).sort((a, b) => rank(a.name) - rank(b.name));
    return (
        <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0}>
                <BarChart data={chartData} margin={{ top: 20, right: 0, left: 0, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke={CHART_GRID} vertical={false} />
                    <XAxis dataKey="name" stroke={CHART_AXIS} fontSize={12} />
                    <YAxis stroke={CHART_AXIS} fontSize={12} />
                    <Tooltip {...TOOLTIP} />
                    <Bar dataKey="value" name="Count" radius={[4, 4, 0, 0]}>
                        {chartData.map((d) => <Cell key={d.name} fill={gradeColor(d.name)} />)}
                    </Bar>
                </BarChart>
            </ResponsiveContainer>
        </div>
    );
}

export function YearlyTrendChart({ data }: { data: any[] }) {
    const formattedData = [...data].sort((a, b) => Number(a.year) - Number(b.year));
    return (
        <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0}>
                <AreaChart data={formattedData} margin={{ top: 20, right: 30, left: 0, bottom: 0 }}>
                    <defs>
                        <linearGradient id="colorCgpa" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor={CHART_ACCENT} stopOpacity={0.3} />
                            <stop offset="95%" stopColor={CHART_ACCENT} stopOpacity={0} />
                        </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke={CHART_GRID} vertical={false} />
                    <XAxis dataKey="year" stroke={CHART_AXIS} fontSize={12} />
                    <YAxis domain={[(min: number) => Math.floor(min - 0.5), (max: number) => Math.min(10, Math.ceil(max + 0.5))]} allowDecimals={false} stroke={CHART_AXIS} fontSize={12} />
                    <Tooltip {...TOOLTIP} />
                    <Area type="monotone" dataKey="averageCGPA" name="Average CGPA" stroke={CHART_ACCENT} fillOpacity={1} fill="url(#colorCgpa)" strokeWidth={3} />
                </AreaChart>
            </ResponsiveContainer>
        </div>
    );
}

export function SemesterTrendChart({ data }: { data: any[] }) {
    return (
        <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0}>
                <LineChart data={data} margin={{ top: 20, right: 30, left: 0, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke={CHART_GRID} vertical={false} />
                    <XAxis dataKey="semester" stroke={CHART_AXIS} fontSize={12} />
                    <YAxis domain={['dataMin - 0.5', 'dataMax + 0.5']} tickFormatter={fmt2} stroke={CHART_AXIS} fontSize={12} />
                    <Tooltip {...TOOLTIP} />
                    <Line type="monotone" dataKey="averageSGPA" name="Average SGPA" stroke={CHART_ACCENT} strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 6 }} />
                </LineChart>
            </ResponsiveContainer>
        </div>
    );
}

export function MarksHistogramChart({ data }: { data: { range: string; count: number }[] }) {
    return (
        <div className="h-[280px] w-full">
            <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0}>
                <BarChart data={data} margin={{ top: 20, right: 0, left: 0, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke={CHART_GRID} vertical={false} />
                    <XAxis dataKey="range" stroke={CHART_AXIS} fontSize={12} />
                    <YAxis stroke={CHART_AXIS} fontSize={12} allowDecimals={false} />
                    <Tooltip {...TOOLTIP} />
                    <Bar dataKey="count" name="Students" fill={CHART_ACCENT} radius={[4, 4, 0, 0]} />
                </BarChart>
            </ResponsiveContainer>
        </div>
    );
}

export function BranchAvgMarksChart({ data }: { data: { branch_code: string; avg_marks: number; total_students: number }[] }) {
    const sorted = [...data].sort((a, b) => b.avg_marks - a.avg_marks);
    return (
        <div className="h-[280px] w-full">
            <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0}>
                <BarChart data={sorted} margin={{ top: 20, right: 0, left: 0, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke={CHART_GRID} vertical={false} />
                    <XAxis dataKey="branch_code" stroke={CHART_AXIS} fontSize={12} />
                    <YAxis domain={[0, 10]} stroke={CHART_AXIS} fontSize={12} />
                    <Tooltip {...TOOLTIP} />
                    <Bar dataKey="avg_marks" name="Avg GPA" fill={CHART_ACCENT} radius={[4, 4, 0, 0]} />
                </BarChart>
            </ResponsiveContainer>
        </div>
    );
}

export function SubjectYearTrendChart({ data }: { data: { year_of_study: string; avg_marks: number }[] }) {
    const sorted = [...data].sort((a, b) => a.year_of_study.localeCompare(b.year_of_study));
    return (
        <div className="h-[280px] w-full">
            <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0}>
                <LineChart data={sorted} margin={{ top: 20, right: 30, left: 0, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke={CHART_GRID} vertical={false} />
                    <XAxis dataKey="year_of_study" stroke={CHART_AXIS} fontSize={12} />
                    <YAxis domain={['dataMin - 0.5', 'dataMax + 0.5']} tickFormatter={fmt2} stroke={CHART_AXIS} fontSize={12} />
                    <Tooltip {...TOOLTIP} />
                    <Line type="monotone" dataKey="avg_marks" name="Avg GPA" stroke={CHART_ACCENT} strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 6 }} />
                </LineChart>
            </ResponsiveContainer>
        </div>
    );
}

export function TopPerformersByBranchChart({ data }: { data: { branch: string; count: number }[] }) {
    const sorted = [...data].sort((a, b) => b.count - a.count);
    return (
        <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0}>
                <BarChart data={sorted} margin={{ top: 20, right: 0, left: 0, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke={CHART_GRID} vertical={false} />
                    <XAxis dataKey="branch" stroke={CHART_AXIS} fontSize={12} />
                    <YAxis stroke={CHART_AXIS} fontSize={12} allowDecimals={false} />
                    <Tooltip {...TOOLTIP} />
                    <Bar dataKey="count" name="Top Performers" fill={CHART_ACCENT} radius={[4, 4, 0, 0]}>
                        {sorted.map((_, index) => (
                            <Cell key={`cell-${index}`} fill={CHART_ACCENT} fillOpacity={index < 3 ? 1 : 0.6} />
                        ))}
                    </Bar>
                </BarChart>
            </ResponsiveContainer>
        </div>
    );
}
