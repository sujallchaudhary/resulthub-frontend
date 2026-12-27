"use client";

import { useMemo } from 'react';
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    ResponsiveContainer,
    LineChart,
    Line,
    Cell,
} from 'recharts';
import { Student } from '@/lib/data';
import { CHART_AXIS, CHART_GRID, SERIES, TOOLTIP } from '@/lib/chartTheme';
import { formatGrade } from '@/lib/utils';

interface CompareChartsProps {
    students: Student[];
}

export function CompareCharts({ students }: CompareChartsProps) {
    // 1. Prepare Data for CGPA Comparison Bar Chart
    const cgpaData = useMemo(() => {
        return students.map((stu) => ({
            name: stu.name.split(' ')[0], // Use first name for brevity
            fullName: stu.name,
            rollNo: stu.rollNo,
            cgpa: stu.cgpa,
        }));
    }, [students]);

    // 2. Prepare Data for Semester Trend Line Chart
    // We need to merge all semesters together. e.g. { semester: "1", "Rahul": 9.8, "Anjali": 9.4 }
    const trendData = useMemo(() => {
        // Find the maximum number of semesters any student has completed
        let maxSems = 0;
        students.forEach(s => {
            const sems = s.semesters || [];
            if (sems.length > maxSems) maxSems = sems.length;
        });

        const data = [];
        for (let i = 1; i <= maxSems; i++) {
            const dataPoint: any = { semester: `Sem ${i}` };
            students.forEach(s => {
                const sems = s.semesters || [];
                const semData = sems.find(sem => Number(sem.semester) === i);
                // Only plot if they actually have data for this semester
                if (semData) {
                    dataPoint[s.rollNo] = semData.sgpa;
                }
            });
            data.push(dataPoint);
        }
        return data;
    }, [students]);

    // Calculate Y-axis domain based on min/max CGPA/SGPA to make differences more visible
    const yDomain = useMemo(() => {
        let min = 10;
        let max = 0;

        // Check CGPAs
        students.forEach(s => {
            if (s.cgpa < min) min = s.cgpa;
            if (s.cgpa > max) max = s.cgpa;

            // Check SGPAs
            const sems = s.semesters || [];
            sems.forEach(sem => {
                if (sem.sgpa < min) min = sem.sgpa;
                if (sem.sgpa > max) max = sem.sgpa;
            });
        });

        // Add some padding and clamp between 0 and 10
        return [
            Math.max(0, Math.floor(min - 0.5)),
            Math.min(10, Math.ceil(max + 0.2))
        ];
    }, [students]);

    if (students.length === 0) return null;

    return (
        <div className="flex flex-col gap-5 w-full">
            {/* CGPA Bar Chart */}
            <div className="card p-4 sm:p-6">
                <h2 className="font-bold mb-4" style={{ color: 'var(--text-primary)' }}>Overall CGPA</h2>
                <div className="h-[350px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart
                            data={cgpaData}
                            margin={{ top: 20, right: 30, left: 0, bottom: 20 }}
                        >
                            <CartesianGrid strokeDasharray="3 3" stroke={CHART_GRID} vertical={false} />
                            <XAxis
                                dataKey="name"
                                stroke={CHART_AXIS}
                                fontSize={13}
                                tickLine={false}
                                axisLine={false}
                                dy={10}
                            />
                            <YAxis
                                stroke={CHART_AXIS}
                                fontSize={13}
                                tickLine={false}
                                axisLine={false}
                                dx={-10}
                                domain={yDomain}
                                tickFormatter={(val) => formatGrade(val, 1)}
                            />
                            <Tooltip
                                {...TOOLTIP}
                                formatter={(value: any) => [`${formatGrade(Number(value), 2)} CGPA`, 'Score']}
                            />
                            <Bar
                                dataKey="cgpa"
                                radius={[6, 6, 0, 0]}
                                barSize={40}
                            >
                                {cgpaData.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={SERIES[index % SERIES.length]} />
                                ))}
                            </Bar>
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* SGPA Trend Line Chart */}
            <div className="card p-4 sm:p-6">
                <h2 className="font-bold mb-4" style={{ color: 'var(--text-primary)' }}>SGPA by semester</h2>
                <div className="h-[400px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                        <LineChart
                            data={trendData}
                            margin={{ top: 20, right: 30, left: 0, bottom: 20 }}
                        >
                            <CartesianGrid strokeDasharray="3 3" stroke={CHART_GRID} vertical={false} />
                            <XAxis
                                dataKey="semester"
                                stroke={CHART_AXIS}
                                fontSize={13}
                                tickLine={false}
                                axisLine={false}
                                dy={10}
                            />
                            <YAxis
                                stroke={CHART_AXIS}
                                fontSize={13}
                                tickLine={false}
                                axisLine={false}
                                dx={-10}
                                domain={yDomain}
                                tickFormatter={(val) => formatGrade(val, 1)}
                            />
                            <Tooltip
                                {...TOOLTIP}
                                formatter={(value: any, name: any) => {
                                    // Match roll number back to name for the tooltip
                                    const student = students.find(s => s.rollNo === String(name));
                                    return [`${formatGrade(Number(value), 2)} SGPA`, student ? student.name.split(' ')[0] : String(name)];
                                }}
                            />
                            <Legend
                                verticalAlign="bottom"
                                height={36}
                                wrapperStyle={{ paddingTop: '20px' }}
                                formatter={(value, entry, index) => {
                                    const student = students.find(s => s.rollNo === value);
                                    return <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}>{student ? student.name.split(' ')[0] : value}</span>;
                                }}
                            />

                            {students.map((stu, index) => (
                                <Line
                                    key={stu.rollNo}
                                    type="monotone"
                                    dataKey={stu.rollNo}
                                    stroke={SERIES[index % SERIES.length]}
                                    strokeWidth={3}
                                    dot={{ r: 4, fill: SERIES[index % SERIES.length], strokeWidth: 2, stroke: 'var(--surface)' }}
                                    activeDot={{ r: 7, strokeWidth: 0 }}
                                    connectNulls={true}
                                    animationDuration={1500}
                                />
                            ))}
                        </LineChart>
                    </ResponsiveContainer>
                </div>
            </div>

        </div>
    );
}
