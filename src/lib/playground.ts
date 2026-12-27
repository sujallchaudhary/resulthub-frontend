// What-if CGPA engine behind the Playground page, the profile's "after drop" tile and
// bulk lookup. All three go through computePlayground(), so they always agree.

import type { Score, Student } from './data';
import { gradePoints } from './grades';

export type DropCount = 1 | 2;

export interface PlaygroundSubject {
    /** Unique per semester: the same code can legitimately appear in two semesters. */
    key: string;
    code: string;
    grade: string;
    semester: number;
    credits: number;
    /** true when the API had no credits and we guessed from the subject code. */
    estimated: boolean;
    /** null = no result yet (RL/blank): left out of every calculation. */
    points: number | null;
}

export interface PlaygroundSemester {
    semester: number;
    sgpa: number;
    /** Credits secured: the weight the official CGPA gives this semester. */
    credits: number;
    creditsRegistered: number;
    subjects: PlaygroundSubject[];
}

export interface Edits {
    points: Record<string, number>;
    credits: Record<string, number>;
}
export const NO_EDITS: Edits = { points: {}, credits: {} };

// ── Credits ───────────────────────────────────────────────
/**
 * Fallback for subjects whose credits the API doesn't know. NSUT code patterns:
 * VA* audit courses are 0, FCFO* foundation electives 2, everything else 4.
 */
function predictCredits(code: string): number {
    const c = code.toUpperCase().trim();
    if (c.startsWith('VA')) return 0;
    if (c.startsWith('FCFO')) return 2;
    return 4;
}

export function resolveCredits(subject: Pick<Score, 'subject_code' | 'credits'>): { credits: number; estimated: boolean } {
    const { credits } = subject;
    if (typeof credits === 'number' && Number.isFinite(credits) && credits >= 0) return { credits, estimated: false };
    return { credits: predictCredits(subject.subject_code), estimated: true };
}

// ── Study year and drop allowance ─────────────────────────
/**
 * Calendar year minus admission year, kept within 1–4. It rolls over every 1 January:
 * the 2023 batch is 3rd year through 2026 and 4th year from 1 Jan 2027. Graduated
 * batches stay at 4.
 */
export function getStudyYear(admissionYear: string | number, today: Date = new Date()): number | null {
    const admitted = parseInt(String(admissionYear), 10);
    if (!Number.isFinite(admitted) || admitted < 1900) return null;
    return Math.min(4, Math.max(1, today.getFullYear() - admitted));
}

/** 4th years may drop two subjects, everyone else one. */
export function defaultDropCount(studyYear: number | null): DropCount {
    return studyYear === 4 ? 2 : 1;
}

export function ordinalYear(studyYear: number): string {
    return `${studyYear}${['st', 'nd', 'rd'][studyYear - 1] ?? 'th'} year`;
}

// ── Building the model from an API profile ────────────────
export function buildSemesters(student: Pick<Student, 'semesters'>, college: string): PlaygroundSemester[] {
    return (student.semesters ?? [])
        .map((sem) => {
            const semester = Number(sem.semester);
            const subjects = (sem.subjects ?? []).map((s): PlaygroundSubject => ({
                key: `${semester}:${s.subject_code}`,
                code: s.subject_code,
                grade: s.grade,
                semester,
                ...resolveCredits(s),
                points: gradePoints(s.grade, s.marks, college),
            }));
            const sums = tally(subjects, NO_EDITS, new Set());
            const secured = Number(sem.credits_secured) || 0;
            return {
                semester,
                // A semester can arrive without an SGPA row; its own grades are the best stand-in.
                sgpa: sem.sgpa ?? (sums.credits > 0 ? sums.weighted / sums.credits : 0),
                credits: secured > 0 ? secured : sums.passed,
                creditsRegistered: Number(sem.credits_registered) || 0,
                subjects,
            };
        })
        .sort((a, b) => a.semester - b.semester);
}

export function hasSubjects(semesters: PlaygroundSemester[]): boolean {
    return semesters.some((s) => s.subjects.length > 0);
}

// ── Engine ────────────────────────────────────────────────
function tally(subjects: PlaygroundSubject[], edits: Edits, dropped: ReadonlySet<string>) {
    let weighted = 0, credits = 0, passed = 0;
    for (const sub of subjects) {
        if (dropped.has(sub.key)) continue;
        const points = edits.points[sub.key] ?? sub.points;
        if (points === null) continue;
        const cr = edits.credits[sub.key] ?? sub.credits;
        weighted += points * cr;
        credits += cr;
        if (points > 0) passed += cr;
    }
    return { weighted, credits, passed };
}

export interface PlaygroundResult {
    perSemester: { semester: number; sgpa: number; changed: boolean }[];
    cgpaDelta: number;
    newCGPA: number;
    creditsDelta: number;
}

/**
 * Overall CGPA after grade/credit edits and drops.
 *
 * Mirrors the official formula, Σ(SGPA × credits secured) / Σ(credits secured): failed
 * subjects count towards a semester's SGPA but not towards its weight. Only the change is
 * computed here and added to the official CGPA, so an imperfect credit estimate can't
 * shift the starting point.
 */
export function computePlayground(
    semesters: PlaygroundSemester[],
    droppedKeys: Iterable<string>,
    edits: Edits,
    officialCGPA: number,
): PlaygroundResult {
    const dropped = new Set(droppedKeys);
    const none = new Set<string>();
    let baseWeighted = 0, baseCredits = 0, newWeighted = 0, newCredits = 0;

    const perSemester = semesters.map((sem) => {
        const before = tally(sem.subjects, NO_EDITS, none);
        const after = tally(sem.subjects, edits, dropped);
        const changed = before.weighted !== after.weighted || before.credits !== after.credits;
        const delta = changed && before.credits > 0 && after.credits > 0
            ? after.weighted / after.credits - before.weighted / before.credits
            : 0;
        const sgpa = Math.min(10, Math.max(0, sem.sgpa + delta));
        const credits = Math.max(0, sem.credits + after.passed - before.passed);

        baseWeighted += sem.sgpa * sem.credits;
        baseCredits += sem.credits;
        newWeighted += sgpa * credits;
        newCredits += credits;
        return { semester: sem.semester, sgpa, changed };
    });

    const base = baseCredits > 0 ? baseWeighted / baseCredits : officialCGPA;
    const next = newCredits > 0 ? newWeighted / newCredits : base;
    const cgpaDelta = next - base;
    return {
        perSemester,
        cgpaDelta,
        // Rounded so float noise (7.9999999) never truncates to 7.99 on screen.
        newCGPA: Math.round(Math.min(10, Math.max(0, officialCGPA + cgpaDelta)) * 1e6) / 1e6,
        creditsDelta: newCredits - baseCredits,
    };
}

// ── Drop recommendation ───────────────────────────────────
export interface DropRecommendation {
    subjects: PlaygroundSubject[];
    cgpaDelta: number;
    newCGPA: number;
}

const MIN_GAIN = 0.001;

/** Best set of up to `count` subjects to drop, or null when no drop raises the CGPA. */
export function recommendDrops(
    semesters: PlaygroundSemester[],
    count: DropCount,
    officialCGPA: number,
    edits: Edits = NO_EDITS,
): DropRecommendation | null {
    const pool = semesters.flatMap((s) => s.subjects).filter((s) => isDroppable(s, edits));
    // Never suggest dropping everything there is.
    if (pool.length <= count) return null;

    const before = computePlayground(semesters, [], edits, officialCGPA).cgpaDelta;
    let best: DropRecommendation | null = null;
    let bestGain = MIN_GAIN;
    const consider = (subjects: PlaygroundSubject[]) => {
        const r = computePlayground(semesters, subjects.map((s) => s.key), edits, officialCGPA);
        const gain = r.cgpaDelta - before;
        if (gain > bestGain + 1e-9) {
            best = { subjects, cgpaDelta: gain, newCGPA: r.newCGPA };
            bestGain = gain;
        }
    };

    pool.forEach((a, i) => {
        consider([a]);
        if (count === 2) for (let j = i + 1; j < pool.length; j++) consider([a, pool[j]]);
    });
    return best;
}

/** Zero-credit and result-pending subjects don't affect CGPA, so dropping them is meaningless. */
export function isDroppable(subject: PlaygroundSubject, edits: Edits = NO_EDITS): boolean {
    const points = edits.points[subject.key] ?? subject.points;
    return points !== null && (edits.credits[subject.key] ?? subject.credits) > 0;
}

/**
 * Simulated CGPAs are rounded. formatGrade() truncates, which suits official figures but
 * would show 9.64 + 0.05 as 9.68.
 */
export function formatSimulated(cgpa: number): string {
    return cgpa.toFixed(2);
}

/** Signed gain for display: two decimals, or three when two would read as zero. */
export function formatDelta(delta: number): string {
    const abs = Math.abs(delta);
    const text = abs.toFixed(abs > 0 && abs < 0.01 ? 3 : 2);
    return Number(text) === 0 ? '0.00' : `${delta > 0 ? '+' : '−'}${text}`;
}
