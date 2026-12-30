"use client";

import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { useCollege } from '@/components/CollegeProvider';
import { PageHeader } from '@/components/PageHeader';
import { fetchStudentProfile, type Student } from '@/lib/data';
import {
    buildSemesters, computePlayground, defaultDropCount, getStudyYear, hasSubjects, NO_EDITS, ordinalYear, recommendDrops,
    type DropCount, type Edits, type PlaygroundSemester,
} from '@/lib/playground';
import { PlaygroundSkeleton } from './PlaygroundSkeleton';
import { DropPicker } from './DropPicker';
import { GoalPlanner } from './GoalPlanner';
import { ResultBar } from './ResultBar';
import { SemesterCard } from './SemesterCard';

type LoadState = { id: string; student: Student | null; failed?: boolean };

export function PlaygroundClient({ rollNo }: { rollNo: string }) {
    const { college } = useCollege();
    const [state, setState] = useState<LoadState | null>(null);
    const [attempt, setAttempt] = useState(0);
    const id = `${college}:${rollNo}:${attempt}`;

    useEffect(() => {
        let stale = false;
        fetchStudentProfile(rollNo, college)
            .then((student) => { if (!stale) setState({ id, student }); })
            .catch(() => { if (!stale) setState({ id, student: null, failed: true }); });
        return () => { stale = true; };
    }, [rollNo, college, id]);

    const student = state?.student;
    const semesters = useMemo(() => (student ? buildSemesters(student, college) : []), [student, college]);

    if (!state || state.id !== id) return <PlaygroundSkeleton />;

    if (!student || !hasSubjects(semesters)) {
        const [title, text] = state.failed
            ? ['Couldn’t load this result', 'The server didn’t respond. Check your connection and try again.']
            : !student
                ? ['Student not found', `No result for ${rollNo} at this college. Check the roll number, or switch college in the top bar.`]
                : ['No subjects to work with yet', 'This student has no subject-wise results, so there is nothing to change.'];
        return (
            <div className="max-w-2xl mx-auto px-4 sm:px-6 py-16 text-center">
                <h1 className="text-xl font-bold" style={{ color: 'var(--text-primary)' }}>{title}</h1>
                <p className="text-sm mt-2" style={{ color: 'var(--text-secondary)' }}>{text}</p>
                <div className="flex justify-center gap-2 mt-5">
                    {state.failed && <button type="button" onClick={() => setAttempt((n) => n + 1)} className="btn-accent">Try again</button>}
                    <Link href="/playground" className="btn-ghost">Use another roll number</Link>
                </div>
            </div>
        );
    }

    return <PlaygroundEditor key={id} student={student} semesters={semesters} />;
}

function PlaygroundEditor({ student, semesters }: { student: Student; semesters: PlaygroundSemester[] }) {
    const studyYear = getStudyYear(student.year_of_study);
    const allowed = defaultDropCount(studyYear);
    const [dropCount, setDropCount] = useState<DropCount>(allowed);
    const [dropped, setDropped] = useState<string[]>([]);
    const [edits, setEdits] = useState<Edits>(NO_EDITS);

    const result = useMemo(() => computePlayground(semesters, dropped, edits, student.cgpa), [semesters, dropped, edits, student.cgpa]);
    const recommendation = useMemo(() => recommendDrops(semesters, dropCount, student.cgpa, edits), [semesters, dropCount, edits, student.cgpa]);
    const recommended = useMemo(() => new Set(recommendation?.subjects.map((s) => s.key)), [recommendation]);
    const applied = recommended.size > 0 && dropped.length === recommended.size && dropped.every((k) => recommended.has(k));

    const originals = useMemo(() => new Map(semesters.flatMap((s) => s.subjects).map((s) => [s.key, s])), [semesters]);
    // Choosing the original value again removes the edit, so "changed" stays truthful.
    const edit = useCallback((field: keyof Edits, key: string, value: number) => {
        setEdits((prev) => {
            const next = { ...prev[field] };
            if (originals.get(key)?.[field] === value) delete next[key];
            else next[key] = value;
            return { ...prev, [field]: next };
        });
        if (field === 'credits' && value === 0) setDropped((prev) => prev.filter((k) => k !== key));
    }, [originals]);

    const changeCount = (count: DropCount) => {
        setDropCount(count);
        setDropped((prev) => prev.slice(0, count));
    };
    const toggleDrop = (key: string) => setDropped((prev) =>
        prev.includes(key) ? prev.filter((k) => k !== key) : prev.length < dropCount ? [...prev, key] : prev);
    const reset = () => { setDropped([]); setEdits(NO_EDITS); setDropCount(allowed); };

    const changed = dropped.length > 0 || Object.keys(edits.points).length > 0 || Object.keys(edits.credits).length > 0;
    const sgpas = semesters.map((s) => s.sgpa).filter((s) => s > 0);
    const perSemester = new Map(result.perSemester.map((s) => [s.semester, s]));

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-5">
            <Link href={`/student/${student.rollNo}`} prefetch={false} className="inline-flex items-center gap-1.5 text-sm hover:underline" style={{ color: 'var(--text-secondary)' }}>
                <ArrowLeft size={14} /> Full profile
            </Link>

            <PageHeader
                title="Playground"
                description={<>
                    <strong style={{ color: 'var(--text-primary)' }}>{student.name}</strong> · <span className="mono">{student.rollNo}</span>
                    {studyYear && <> · {ordinalYear(studyYear)}</>}
                    <br />Change grades or credits, or drop subjects, and see the CGPA move. Nothing is saved.
                </>}
                actions={<Link href="/playground" className="btn-ghost">Another student</Link>}
            />

            <ResultBar official={student.cgpa} next={changed ? result.newCGPA : student.cgpa} delta={result.cgpaDelta} changed={changed} onReset={reset} />

            <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_320px] gap-5 items-start">
                <div className="space-y-5 min-w-0">
                    <DropPicker
                        count={dropCount}
                        onCount={changeCount}
                        defaultNote={studyYear
                            ? `${ordinalYear(studyYear)}: ${allowed} drop${allowed > 1 ? 's' : ''} by default. Try either.`
                            : 'Choose how many to try.'}
                        recommendation={recommendation}
                        applied={applied}
                        onApply={() => setDropped([...recommended])}
                    />
                    {semesters.some((s) => s.subjects.some((sub) => sub.estimated)) && (
                        <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                            <strong>est.</strong> marks credits estimated from the subject code. Correct any that are wrong for an accurate result.
                        </p>
                    )}
                    <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 items-start">
                        {semesters.filter((s) => s.subjects.length > 0).map((s) => (
                            <SemesterCard
                                key={s.semester}
                                semester={s}
                                sgpa={perSemester.get(s.semester)?.sgpa ?? s.sgpa}
                                changed={perSemester.get(s.semester)?.changed ?? false}
                                edits={edits}
                                dropped={dropped}
                                dropsFull={dropped.length >= dropCount}
                                recommended={recommended}
                                onPoints={(key, n) => edit('points', key, n)}
                                onCredits={(key, n) => edit('credits', key, n)}
                                onToggleDrop={toggleDrop}
                            />
                        ))}
                    </div>
                </div>
                <GoalPlanner
                    currentCGPA={changed ? result.newCGPA : student.cgpa}
                    creditsSoFar={Math.max(0, semesters.reduce((n, s) => n + s.credits, 0) + result.creditsDelta)}
                    bestSgpa={sgpas.length ? Math.max(...sgpas) : undefined}
                    avgSgpa={sgpas.length ? sgpas.reduce((a, b) => a + b, 0) / sgpas.length : undefined}
                    avgCredits={Math.round(semesters.reduce((n, s) => n + s.credits, 0) / semesters.length)}
                    currentSemester={Math.max(...semesters.map((s) => s.semester))}
                />
            </div>
        </div>
    );
}
