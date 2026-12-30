import Link from 'next/link';
import { GuidePage, guideMetadata } from '@/components/content/GuidePage';

import { fetchStats } from '@/lib/data';
import { cacheBriefly } from '@/lib/cacheBriefly';

export const metadata = guideMetadata('cgpa-statistics');

interface BatchStats {
    overall: { totalStudents: number; averageCGPA: number };
    departmentStats: { departmentCode: string; medianCGPA: number; AverageCGPA: number; branchSize: number }[];
    cgpaDistribution: { range: string; count: number }[];
    semesterAverages: { semester: number; averageSGPA: number; studentCount: number }[];
}

const COLLEGES = [
    { id: 'nsut', label: 'NSUT' },
    { id: 'dtu', label: 'DTU' },
    { id: 'igdtuw', label: 'IGDTUW' },
];
/** Smaller groups say more about a few people than about the branch. */
const MIN_BRANCH_SIZE = 30;

const share = (batch: BatchStats, from: number) => {
    const total = batch.cgpaDistribution.reduce((sum, r) => sum + r.count, 0);
    const above = batch.cgpaDistribution.filter((r) => parseInt(r.range, 10) >= from).reduce((sum, r) => sum + r.count, 0);
    return total ? `${((above / total) * 100).toFixed(0)}%` : '–';
};

export default async function Page() {
    const colleges = await Promise.all(COLLEGES.map(async (c) => {
        const stats: Record<string, BatchStats> | null = await fetchStats(c.id).catch(() => null);
        return { ...c, batches: Object.entries(stats ?? {}).filter(([, b]) => b?.overall?.totalStudents > 0).sort(([a], [b]) => Number(a) - Number(b)) };
    }));
    const available = colleges.filter((c) => c.batches.length > 0);
    if (available.length < colleges.length) await cacheBriefly();

    return (
        <GuidePage slug="cgpa-statistics">
            <p>A CGPA only means something next to other people’s. The tables below are worked out from the results on this site and update when new ones are added.</p>

            <h2>CGPA by batch</h2>
            {available.length === 0 && <p>The figures couldn’t be loaded just now. Please try again in a few minutes, or see <Link href="/analytics">Analytics</Link>.</p>}
            {available.map((c) => (
                <div key={c.id}>
                    <h3>{c.label}</h3>
                    <div className="table-wrap"><table>
                        <thead><tr><th>Batch</th><th>Students</th><th>Average CGPA</th><th>8 or above</th><th>9 or above</th></tr></thead>
                        <tbody>{c.batches.map(([year, b]) => (
                            <tr key={year}><td><strong>{year}</strong></td><td>{b.overall.totalStudents.toLocaleString('en-IN')}</td><td>{b.overall.averageCGPA.toFixed(2)}</td><td>{share(b, 8)}</td><td>{share(b, 9)}</td></tr>
                        ))}</tbody>
                    </table></div>
                </div>
            ))}

            <h2>So what counts as good?</h2>
            <p>Find your batch in the table and look at the last two columns. They show how rare a CGPA of 8 or 9 is among people who sat the same exams as you. That is more useful than a fixed cut-off, because the same CGPA places you differently in each university and batch.</p>
            <p>Two practical points matter as well:</p>
            <ul>
                <li><strong>Eligibility cut-offs.</strong> Employers and postgraduate programmes often set a minimum CGPA. Clearing it matters more than being a few hundredths higher. Check the figure for each one you care about.</li>
                <li><strong>Direction.</strong> A record that climbs from 7.0 to 8.5 reads differently from one that falls the same distance, even if the CGPAs match.</li>
            </ul>

            <h2>Branch by branch</h2>
            <p>These are medians for the oldest batch we hold, which has the most complete results. Half the branch is above the median and half below. Branches with fewer than {MIN_BRANCH_SIZE} students are left out.</p>
            {available.map((c) => {
                const [year, batch] = c.batches[0];
                const branches = batch.departmentStats.filter((d) => d.branchSize >= MIN_BRANCH_SIZE && d.medianCGPA > 0).sort((a, b) => b.medianCGPA - a.medianCGPA);
                return (
                    <div key={c.id}>
                        <h3>{c.label}, {year} batch</h3>
                        <div className="table-wrap"><table>
                            <thead><tr><th>Branch</th><th>Students</th><th>Median CGPA</th><th>Average CGPA</th></tr></thead>
                            <tbody>{branches.map((d) => <tr key={d.departmentCode}><td><strong>{d.departmentCode}</strong></td><td>{d.branchSize}</td><td>{d.medianCGPA.toFixed(2)}</td><td>{d.AverageCGPA.toFixed(2)}</td></tr>)}</tbody>
                        </table></div>
                    </div>
                );
            })}
            <p>Where the average is below the median, a small number of very low CGPAs is pulling it down.</p>

            <h2>Average SGPA by semester</h2>
            <p>The same batches, semester by semester. This shows whether a dip in your own results was shared by everyone.</p>
            <div className="table-wrap"><table>
                <thead><tr><th>Semester</th>{available.map((c) => <th key={c.id}>{c.label} {c.batches[0][0]}</th>)}</tr></thead>
                <tbody>{[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
                    <tr key={n}><td><strong>{n}</strong></td>{available.map((c) => {
                        const row = c.batches[0][1].semesterAverages.find((s) => Number(s.semester) === n);
                        return <td key={c.id}>{row ? row.averageSGPA.toFixed(2) : '–'}</td>;
                    })}</tr>
                ))}</tbody>
            </table></div>

            <h2>How to read these figures</h2>
            <ul>
                <li>They include students with failed or incomplete semesters, so the averages are lower than for graduates alone.</li>
                <li>Newer batches have fewer semesters behind them, so their figures will move.</li>
                <li>Grade letters differ between universities. The <Link href="/guides/grading-system">grade points guide</Link> explains how.</li>
                <li>Results were read from published documents by software, so small errors are possible.</li>
            </ul>
            <p>For charts and a view of every batch, open <Link href="/analytics">Analytics</Link>.</p>
        </GuidePage>
    );
}
