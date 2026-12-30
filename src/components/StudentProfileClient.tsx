"use client";

import { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, ArrowRight, TrendingUp, TrendingDown, Minus, BookOpen, FlaskConical, Eye, Users, Gift, Columns2 } from 'lucide-react';
import { SgpaChart } from '@/components/Charts';
import { GradeBadge } from '@/components/GradeBadge';
import { RollNoSaver } from '@/components/RollNoSaver';
import { useCollege, type College } from '@/components/CollegeProvider';
import { SubjectHoverLink } from '@/components/SubjectHoverLink';
import { fetchStudentProfile, recordProfileView, Student } from '@/lib/data';
import { GRADE_ORDER, gradeColor, normalizeGrade } from '@/lib/grades';
import { buildSemesters, defaultDropCount, formatDelta, formatSimulated, getStudyYear, hasSubjects, ordinalYear, recommendDrops } from '@/lib/playground';
import { backToResults } from '@/lib/resultsMemory';
import { formatGrade } from '@/lib/utils';

function GradeDistBar({ dist }: { dist: Record<string, number> }) {
    const segments = GRADE_ORDER.filter((g) => dist[g] > 0).map((g) => ({ grade: g, count: dist[g] }));
    if (!segments.length) return null;
    return (
        <div>
            <div className="h-3 rounded-full overflow-hidden flex gap-0.5" aria-hidden>
                {segments.map((s) => (
                    <div key={s.grade} style={{ flexGrow: s.count, backgroundColor: gradeColor(s.grade) }} />
                ))}
            </div>
            <ul className="flex flex-wrap gap-x-4 gap-y-1 mt-2.5">
                {segments.map((s) => (
                    <li key={s.grade} className="flex items-center gap-1.5 text-xs" style={{ color: 'var(--text-secondary)' }}>
                        <span className="w-2 h-2 rounded-full" style={{ backgroundColor: gradeColor(s.grade) }} aria-hidden />
                        <strong style={{ color: 'var(--text-primary)' }}>{s.grade}</strong> {s.count}
                    </li>
                ))}
            </ul>
        </div>
    );
}

// ── Inline stat item ─────────────────────────────────────
function StatItem({ label, value, sub, color }: {
    label: string; value: string; sub?: string; color?: string;
}) {
    return (
        <div className="min-w-0 px-4 py-3">
            <p className="text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>{label}</p>
            <p className="font-black text-xl leading-tight mt-0.5 tabular-nums" style={{ color: color || 'var(--text-primary)' }}>
                {value}
            </p>
            {sub && <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>{sub}</p>}
        </div>
    );
}

const gradeRank = (g: string) => { const i = GRADE_ORDER.indexOf(normalizeGrade(g)); return i === -1 ? 98 : i; };

// ── Semester Section ──────────────────────────────────────
function SemesterSection({ semesters, scores }: {
    semesters: NonNullable<Student['semesters']>;
    scores: { subject_code: string; grade: string; marks: number | string; semester?: number | string }[];
}) {
    if (!semesters?.length) return null;
    const sorted = [...semesters].sort((a, b) => Number(a.semester) - Number(b.semester));
    const gridClass = sorted.length === 1
        ? ''
        : sorted.length === 2
            ? 'grid grid-cols-1 md:grid-cols-2 gap-3'
            : 'grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3';

    return (
        <div className={gridClass}>
            {sorted.map((sem) => {
                const semScores = scores.filter(s => Number(s.semester) === Number(sem.semester));
                const bestGrade = semScores.reduce<typeof semScores[0] | null>((best, s) => {
                    const bi = best ? gradeRank(best.grade) : 99;
                    const ci = gradeRank(s.grade);
                    return ci < bi ? s : best;
                }, null);

                return (
                    <div key={sem.semester} className="card overflow-hidden">
                        <div
                            className="px-3 py-1.5 flex items-center justify-between border-b"
                            style={{ borderColor: 'var(--border)', backgroundColor: 'var(--background)' }}
                        >
                            <div className="flex items-center gap-1.5">
                                <span className="font-bold text-sm" style={{ color: 'var(--text-primary)' }}>
                                    Semester {sem.semester}
                                </span>
                                <span
                                    className="text-xs px-1.5 py-0.5 rounded border"
                                    style={{ borderColor: 'var(--border)', color: 'var(--text-muted)' }}
                                >
                                    {sem.credits_secured}/{sem.credits_registered} cr
                                </span>
                            </div>
                            <span
                                className="font-black text-sm"
                                style={{ color: sem.sgpa >= 8 ? 'var(--success)' : sem.sgpa >= 6 ? 'var(--warning)' : 'var(--danger)' }}
                            >
                                {sem.sgpa > 0 ? formatGrade(sem.sgpa, 2) : '—'}
                            </span>
                        </div>
                        {semScores.length > 0 && (
                            <table className="w-full data-table data-table-compact">
                                <thead>
                                    <tr>
                                        <th className="text-left">Subject</th>
                                        <th className="text-center w-16">Grade</th>
                                        <th className="text-right w-14">GPA</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {semScores.map((score, si) => {
                                        const isBest = score === bestGrade;
                                        return (
                                            <tr
                                                key={si}
                                                style={isBest ? { borderLeft: '3px solid var(--success)' } : {}}
                                            >
                                                <td>
                                                    <SubjectHoverLink code={score.subject_code} className="mono" style={{ color: 'var(--text-primary)' }} />
                                                </td>
                                                <td className="text-center">
                                                    <GradeBadge grade={score.grade} />
                                                </td>
                                                <td className="text-right">
                                                    <span className="mono text-xs" style={{ color: 'var(--text-secondary)' }}>
                                                        {score.marks !== null && score.marks !== undefined && score.marks !== ''
                                                            ? score.marks
                                                            : '—'}
                                                    </span>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        )}
                    </div>
                );
            })}
        </div>
    );
}

// ── Main client component ─────────────────────────────────
export default function StudentProfileClient({ rollNo, initial }: {
    rollNo: string;
    /** Loaded on the server. Missing only if the API didn't answer; then the browser tries. */
    initial?: { student: Student; college: College };
}) {
    const chosen = useCollege().college;
    const college = initial?.college ?? chosen;
    const router = useRouter();
    const [student, setStudent] = useState<Student | null>(initial?.student ?? null);
    const [loading, setLoading] = useState(!initial);
    const [viewCount, setViewCount] = useState<number | null>(initial?.student.profile_views ?? null);

    useEffect(() => {
        if (!initial) setLoading(true);
        // Also when the page came with the data: that HTML can be a day old, while the API's
        // cache is purged as soon as new results are added.
        fetchStudentProfile(rollNo, college)
            .then((s) => {
                if (!s) return;
                setStudent(s);
                setViewCount((prev) => prev ?? s.profile_views ?? 0);
            })
            .catch(() => { /* keep what the page came with, if anything */ })
            .finally(() => setLoading(false));
    }, [rollNo, college, initial]);

    // Count each profile at most once per browser session (also guards against
    // React strict-mode double-firing effects in dev).
    useEffect(() => {
        const key = `pv:${college}:${rollNo}`;
        if (sessionStorage.getItem(key)) return;
        sessionStorage.setItem(key, '1');
        recordProfileView(rollNo, college).then((count) => {
            if (count !== null) setViewCount(count);
        });
    }, [rollNo, college]);

    // Same engine and default drop count as the Playground, so the numbers match there.
    const drop = useMemo(() => {
        if (!student) return null;
        const semesters = buildSemesters(student, college);
        if (!hasSubjects(semesters)) return null;
        return recommendDrops(semesters, defaultDropCount(getStudyYear(student.year_of_study)), student.cgpa);
    }, [student, college]);

    if (loading) {
        return (
            <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
                <div className="animate-pulse space-y-4">
                    <div className="h-4 w-32 rounded" style={{ backgroundColor: 'var(--surface-elevated)' }} />
                    <div className="card px-5 py-4">
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 rounded-xl" style={{ backgroundColor: 'var(--surface-elevated)' }} />
                            <div className="space-y-2 flex-1">
                                <div className="h-5 w-48 rounded" style={{ backgroundColor: 'var(--surface-elevated)' }} />
                                <div className="h-3 w-32 rounded" style={{ backgroundColor: 'var(--surface-elevated)' }} />
                            </div>
                        </div>
                    </div>
                    <div className="card h-24" style={{ backgroundColor: 'var(--surface-elevated)' }} />
                    <div className="card h-64" style={{ backgroundColor: 'var(--surface-elevated)' }} />
                </div>
            </div>
        );
    }

    if (!student) {
        return (
            <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 text-center">
                <p className="text-lg font-semibold" style={{ color: 'var(--text-primary)' }}>Student not found</p>
                <Link href="/" className="text-sm mt-2 inline-block" style={{ color: 'var(--accent)' }}>
                    Back to home
                </Link>
            </div>
        );
    }

    const sgpaList = student.semesters || [];
    const sorted = [...sgpaList].sort((a, b) => Number(a.semester) - Number(b.semester));
    const scores = sgpaList.flatMap(sem =>
        sem.subjects?.map(sub => ({ ...sub, semester: sem.semester })) || []
    );

    const gradeDist: Record<string, number> = {};
    scores.forEach(s => {
        const g = normalizeGrade(s.grade);
        if (g) gradeDist[g] = (gradeDist[g] || 0) + 1;
    });

    const sgpas = sorted.filter(s => s.sgpa > 0).map(s => s.sgpa);
    const lastTwo = sgpas.slice(-2);
    // Ignore sub-0.1 wobbles: a 9.45 → 9.40 dip shouldn't be flagged red as "Declining".
    const TREND_EPS = 0.1;
    const trend = lastTwo.length === 2
        ? lastTwo[1] - lastTwo[0] >= TREND_EPS ? 'up' : lastTwo[0] - lastTwo[1] >= TREND_EPS ? 'down' : 'stable'
        : 'stable';

    const hasTrend = sgpas.length > 1;
    const playgroundHref = `/playground/${student.rollNo}`;
    const studyYear = getStudyYear(student.year_of_study);
    const lastSem = sorted[sorted.length - 1]?.semester;

    const related = [
        { href: `/twin/${student.rollNo}`, icon: Users, title: 'Academic twins', text: 'Students with the most similar record' },
        { href: lastSem ? `/wrapped/${student.rollNo}/${lastSem}` : '/wrapped', icon: Gift, title: 'Semester Wrapped', text: 'A shareable story of the latest semester' },
        { href: `/compare?rolls=${student.rollNo}`, icon: Columns2, title: 'Compare', text: 'Put this record beside others' },
    ];

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-4">

            <RollNoSaver rollNo={student.rollNo} />

            <Link
                href="/result"
                onClick={(e) => {
                    if (e.metaKey || e.ctrlKey || e.shiftKey) return; // opening a new tab
                    e.preventDefault();
                    const url = backToResults();
                    if (url) router.push(url, { scroll: false });
                }}
                className="inline-flex items-center gap-1.5 text-sm group"
                style={{ color: 'var(--text-secondary)' }}
            >
                <ArrowLeft size={14} className="group-hover:-translate-x-0.5 transition-transform" />
                Back to results
            </Link>

            {/* Identity + key stats */}
            <section className="card overflow-hidden">
                <div className="flex flex-wrap items-center gap-x-4 gap-y-3 px-4 sm:px-5 py-4">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                        src={`https://api.dicebear.com/9.x/thumbs/svg?seed=${encodeURIComponent(student.name)}`}
                        alt=""
                        className="w-14 h-14 rounded-xl shrink-0"
                    />
                    <div className="min-w-0 flex-1 basis-56">
                        <h1 className="font-black text-xl sm:text-2xl leading-tight" style={{ color: 'var(--text-primary)' }}>
                            {student.name}
                        </h1>
                        <p className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>
                            <span className="mono">{student.rollNo}</span> · {student.branch_code} · {student.year_of_study} batch
                            {studyYear && <> · {ordinalYear(studyYear)}</>}
                        </p>
                    </div>
                    {viewCount !== null && (
                        <span
                            className="inline-flex items-center gap-1.5 text-sm"
                            style={{ color: 'var(--text-secondary)' }}
                            title={`This profile has been viewed ${viewCount.toLocaleString()} time${viewCount === 1 ? '' : 's'}`}
                        >
                            <Eye size={15} /> {viewCount.toLocaleString()} view{viewCount === 1 ? '' : 's'}
                        </span>
                    )}
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 border-t" style={{ borderColor: 'var(--border)' }}>
                    <StatItem
                        label="CGPA"
                        value={formatGrade(student.cgpa, 2)}
                        color={student.cgpa >= 8 ? 'var(--success)' : student.cgpa >= 6 ? 'var(--warning)' : 'var(--danger)'}
                    />
                    <StatItem label="University rank" value={`#${student.rank}`} sub={`${student.percentile.toFixed(1)} percentile`} />
                    <StatItem label="Branch rank" value={`#${student.branch_rank}`} sub={`in ${student.branch_code}`} />
                    <StatItem label="Credits" value={`${student.credits_completed}`} sub="completed" />
                    <StatItem label="Subjects" value={`${scores.length}`} sub="graded" />
                </div>
                {Object.keys(gradeDist).length > 0 && (
                    <div className="px-4 py-4 border-t" style={{ borderColor: 'var(--border)' }}>
                        <h2 className="text-xs font-semibold mb-2" style={{ color: 'var(--text-secondary)' }}>Grades</h2>
                        <GradeDistBar dist={gradeDist} />
                    </div>
                )}
            </section>

            {/* Playground: the after-drop CGPA is the reason to open it */}
            {scores.length > 0 && (
                <Link
                    href={playgroundHref}
                    prefetch={false}
                    className="group flex flex-wrap items-center gap-x-6 gap-y-3 rounded-xl px-4 sm:px-5 py-4 border transition-colors hover:border-[var(--accent)]"
                    style={{ backgroundColor: 'var(--accent-light)', borderColor: 'var(--accent-light-border)' }}
                >
                    {drop && (
                        <div>
                            <p className="text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>After drop</p>
                            <p className="font-black text-2xl leading-tight tabular-nums" style={{ color: 'var(--text-primary)' }}>
                                {formatSimulated(drop.newCGPA)} <span className="text-sm font-bold" style={{ color: 'var(--success)' }}>{formatDelta(drop.cgpaDelta)}</span>
                            </p>
                        </div>
                    )}
                    <p className="text-sm flex-1 basis-60" style={{ color: 'var(--text-secondary)' }}>
                        {drop
                            ? <>Best case if you drop <strong className="mono" style={{ color: 'var(--text-primary)' }}>{drop.subjects.map((s) => s.code).join(' and ')}</strong>. Try other subjects, grades and targets.</>
                            : 'No drop would raise this CGPA. Try different grades and plan a target.'}
                    </p>
                    <span className="btn-accent"><FlaskConical size={15} /> Open Playground</span>
                </Link>
            )}

            {/* Trend + related tools */}
            <div className={hasTrend ? 'grid grid-cols-1 lg:grid-cols-[3fr_2fr] gap-4' : ''}>
                {hasTrend && (
                    <section className="card p-4 sm:p-5">
                        <div className="flex items-center justify-between mb-3">
                            <h2 className="font-bold" style={{ color: 'var(--text-primary)' }}>SGPA by semester</h2>
                            <span className={`badge gap-1 ${trend === 'up' ? 'badge-success' : trend === 'down' ? 'badge-danger' : 'badge-neutral'}`}>
                                {trend === 'up' ? <TrendingUp size={12} /> : trend === 'down' ? <TrendingDown size={12} /> : <Minus size={12} />}
                                {trend === 'up' ? 'Improving' : trend === 'down' ? 'Declining' : 'Stable'}
                            </span>
                        </div>
                        <SgpaChart data={sgpaList} />
                    </section>
                )}
                <nav aria-label="More about this student" className={`grid gap-3 ${hasTrend ? 'grid-cols-1' : 'grid-cols-1 md:grid-cols-3'}`}>
                    {related.map(({ href, icon: Icon, title, text }) => (
                        <Link key={href} href={href} prefetch={false} className="card-hover px-4 py-3.5 flex items-center gap-3.5">
                            <Icon size={20} className="shrink-0" style={{ color: 'var(--accent)' }} />
                            <span className="min-w-0 flex-1">
                                <span className="block font-semibold text-sm" style={{ color: 'var(--text-primary)' }}>{title}</span>
                                <span className="block text-sm" style={{ color: 'var(--text-secondary)' }}>{text}</span>
                            </span>
                            <ArrowRight size={16} className="shrink-0" style={{ color: 'var(--text-muted)' }} />
                        </Link>
                    ))}
                </nav>
            </div>

            {/* ── Academic Record ── */}
            {sorted.length > 0 ? (
                <section>
                    <h2 className="font-bold mt-2 mb-3" style={{ color: 'var(--text-primary)' }}>Academic record</h2>
                    <SemesterSection semesters={sgpaList} scores={scores} />
                </section>
            ) : (
                <div className="card p-6 text-center">
                    <BookOpen size={24} className="mx-auto mb-2" style={{ color: 'var(--text-muted)' }} />
                    <p className="font-semibold text-sm" style={{ color: 'var(--text-primary)' }}>No results yet</p>
                    <p className="text-sm mt-1 max-w-sm mx-auto" style={{ color: 'var(--text-secondary)' }}>
                        This record fills in once semester results are published.
                    </p>
                </div>
            )}
        </div>
    );
}
