"use client";

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { Loader2, Copy, Check, ClipboardList, ArrowRight, AlertCircle, RotateCcw } from 'lucide-react';
import { useCollege, getApiUrl, College } from '@/components/CollegeProvider';
import { Segmented } from '@/components/Segmented';
import { fetchStudentProfile, Student } from '@/lib/data';
import { parseRoster, normalizeName, ParsedEntry } from '@/lib/bulkParse';
import { buildSemesters, defaultDropCount, formatDelta, formatSimulated, getStudyYear, hasSubjects, recommendDrops, type DropCount } from '@/lib/playground';
import { formatGrade } from '@/lib/utils';

type Status = 'pending' | 'found' | 'ambiguous' | 'notfound';

/** Best result for one drop count; codes is empty when no drop helps. */
interface DropResult {
    cgpa: number;
    gain: number;
    codes: string[];
    estimated: boolean;
}

/** Both counts are worked out once, so switching Auto/1/2 needs no refetch. */
type DropSummary =
    | { state: 'ready'; byCount: Record<DropCount, DropResult> }
    | { state: 'loading' | 'failed' | 'nodata' };

type DropMode = 'auto' | DropCount;
type SortMode = 'input' | 'rank' | 'branch' | 'drop';

/** A match without its subject list: 500 full profiles wouldn't fit in sessionStorage. */
type Match = Omit<Student, 'semesters'> & { drop?: DropSummary };

interface Resolution {
    status: Status;
    matches: Match[];
    totalMatches: number;
    partial?: boolean; // matched via first-name fallback, not the full name
}

const MAX_ENTRIES = 500;
// Keeps the pasted list + results alive across navigation, so coming back
// from a student profile restores the page instead of resetting it
const STORAGE_KEY = 'rh_bulk_state_v2';
const MAX_MATCHES_SHOWN = 8;
const CONCURRENCY = 4;
const YEAR_OPTIONS = ['All', '2025', '2024', '2023', '2022'];
const DROP_MODES: { value: DropMode; label: string }[] = [
    { value: 'auto', label: 'Auto' }, { value: 1, label: '1' }, { value: 2, label: '2' },
];
const SORT_MODES: { value: SortMode; label: string }[] = [
    { value: 'input', label: 'Pasted' }, { value: 'rank', label: 'Rank' }, { value: 'drop', label: 'After drop' }, { value: 'branch', label: 'Branch' },
];

function summarizeDrops(student: Student, college: College): DropSummary {
    const semesters = buildSemesters(student, college);
    if (!hasSubjects(semesters)) return { state: 'nodata' };
    const run = (count: DropCount): DropResult => {
        const rec = recommendDrops(semesters, count, student.cgpa);
        if (!rec) return { cgpa: student.cgpa, gain: 0, codes: [], estimated: false };
        return {
            cgpa: rec.newCGPA,
            gain: rec.cgpaDelta,
            codes: rec.subjects.map((s) => s.code),
            // One guessed credit value anywhere shifts the weighted average.
            estimated: semesters.some((sem) => sem.subjects.some((s) => s.estimated)),
        };
    };
    return { state: 'ready', byCount: { 1: run(1), 2: run(2) } };
}

/** Compact match; the drop summary is filled in only when the subjects are present. */
function toMatch(student: Student, college: College): Match {
    const { semesters, ...rest } = student;
    return semesters?.some((s) => s.subjects) ? { ...rest, drop: summarizeDrops(student, college) } : rest;
}

async function loadDrops(rollNo: string, college: College): Promise<DropSummary> {
    try {
        const student = await fetchStudentProfile(rollNo, college);
        return student ? summarizeDrops(student, college) : { state: 'nodata' };
    } catch {
        return { state: 'failed' };
    }
}

/** Figures still loading when the page was left never arrive; offer the button again. */
function dropUnfinished(results: Record<number, Resolution>): Record<number, Resolution> {
    return Object.fromEntries(Object.entries(results).map(([id, res]) => [id, {
        ...res,
        matches: res.matches.map((m) => (m.drop?.state === 'loading' ? { ...m, drop: undefined } : m)),
    }]));
}

function dropResult(match: Match, mode: DropMode): DropResult | null {
    if (match.drop?.state !== 'ready') return null;
    // Auto applies each student's own allowance, so mixed-batch lists come out right.
    return match.drop.byCount[mode === 'auto' ? defaultDropCount(getStudyYear(match.year_of_study)) : mode];
}

const PLACEHOLDER = `Paste anything — bullets, columns, emails all work:

* Roshan Sharma       2024UCA1908
* Prashant Tak        2024UCD2144
* Anshita
* Daksh Dham

Aaryan Aaloke
aaryan.aaloke.ug24@nsut.ac.in`;

// Runs fn over items with at most `limit` requests in flight
async function runPool<T>(items: T[], limit: number, fn: (item: T) => Promise<void>) {
    let i = 0;
    const workers = Array.from({ length: Math.min(limit, items.length) }, async () => {
        while (i < items.length) {
            const item = items[i++];
            await fn(item);
        }
    });
    await Promise.all(workers);
}

async function resolveEntry(entry: ParsedEntry, college: College, yearFilter: string): Promise<Resolution> {
    // Roll number wins when present; if it doesn't match anyone but we also
    // have a name, fall back to searching by name
    if (entry.roll) {
        const student = await fetchStudentProfile(entry.roll, college).catch(() => null);
        if (student) return { status: 'found', matches: [toMatch(student, college)], totalMatches: 1 };
        if (!entry.name) return { status: 'notfound', matches: [], totalMatches: 0 };
    }

    const name = entry.name!;
    const tokens = name.split(/\s+/);

    // A user-picked year filter wins over any batch hint parsed from an email;
    // full name first, then without the year (in case the filter is wrong),
    // then first name only as a last resort
    const forcedYear = yearFilter !== 'All' ? yearFilter : undefined;
    const attempts: { query: string; year?: string; partial?: boolean }[] = [];
    if (forcedYear) attempts.push({ query: name, year: forcedYear });
    else if (entry.batchHint) attempts.push({ query: name, year: entry.batchHint });
    if (!forcedYear) attempts.push({ query: name });
    if (tokens.length > 1) attempts.push({ query: tokens[0], year: forcedYear, partial: true });
    // If nothing turned up within the forced year, retry unrestricted rather
    // than silently reporting "not found" when the filter was just wrong
    if (forcedYear) attempts.push({ query: name });

    for (const attempt of attempts) {
        try {
            const params = new URLSearchParams();
            params.append('query', attempt.query);
            if (attempt.year) params.append('year', attempt.year);

            const res = await fetch(`${getApiUrl(college)}/filter?${params.toString()}`);
            if (!res.ok) continue;
            const json = await res.json();
            const data: Student[] = json?.data ?? [];
            if (data.length === 0) continue;

            // If any results match the pasted name exactly, keep only those —
            // but keep all of them, so same-name students stay visible
            const exact = data.filter(s => normalizeName(s.name) === normalizeName(name));
            const list = exact.length > 0 ? exact : data;

            const matches = list.slice(0, MAX_MATCHES_SHOWN).map((s) => toMatch(s, college));
            // Search results carry no subjects. Fetch them for a definite match only:
            // 500 ambiguous names could mean thousands of extra requests.
            if (list.length === 1 && !matches[0].drop) matches[0].drop = await loadDrops(matches[0].rollNo, college);

            return {
                status: list.length === 1 ? 'found' : 'ambiguous',
                matches,
                totalMatches: exact.length > 0 ? exact.length : (json?.pagination?.total ?? list.length),
                partial: attempt.partial && exact.length === 0,
            };
        } catch {
            // network hiccup — try the next, looser attempt
        }
    }

    return { status: 'notfound', matches: [], totalMatches: 0 };
}

function StatusBadge({ res }: { res: Resolution }) {
    if (res.status === 'pending') {
        return (
            <span className="badge badge-neutral inline-flex items-center gap-1">
                <Loader2 size={11} className="animate-spin" /> Searching
            </span>
        );
    }
    if (res.status === 'found') return <span className="badge badge-success">Found</span>;
    if (res.status === 'ambiguous') return <span className="badge badge-warning">{res.totalMatches} matches</span>;
    return <span className="badge badge-danger">Not found</span>;
}

function DropFigure({ match, mode, onLoad }: { match: Match; mode: DropMode; onLoad: () => void }) {
    const result = dropResult(match, mode);
    if (result && result.codes.length > 0) {
        return (
            <>
                <p className="font-bold text-base tabular-nums" style={{ color: 'var(--success)' }}>
                    {formatSimulated(result.cgpa)} <span className="text-xs">{formatDelta(result.gain)}</span>
                </p>
                <p className="text-xs mono" style={{ color: 'var(--text-secondary)' }}>
                    {result.codes.join(' + ')}
                    {result.estimated && <span title="Some credits are guessed from the subject code"> · est.</span>}
                </p>
            </>
        );
    }
    if (result) return <p className="text-sm font-medium" style={{ color: 'var(--text-secondary)' }}>No gain</p>;
    if (match.drop?.state === 'loading') {
        return <Loader2 size={15} className="animate-spin my-1" style={{ color: 'var(--text-muted)' }} aria-label="Loading" />;
    }
    if (match.drop?.state === 'nodata') return <p className="text-sm" title="No subject-wise results" style={{ color: 'var(--text-secondary)' }}>—</p>;
    const failed = match.drop?.state === 'failed';
    return (
        <button type="button" onClick={onLoad} className="inline-flex items-center gap-1 text-sm font-semibold underline underline-offset-2 min-h-8 cursor-pointer" style={{ color: 'var(--accent)' }}>
            {failed && <RotateCcw size={13} />}{failed ? 'Retry' : 'Show'}
        </button>
    );
}

function MatchRow({ match, mode, onLoadDrop }: { match: Match; mode: DropMode; onLoadDrop: (rollNo: string) => void }) {
    return (
        <div
            className="grid grid-cols-[4.5rem_minmax(0,1fr)] sm:grid-cols-[minmax(0,1fr)_4.5rem_4.5rem_13rem] gap-x-4 gap-y-2 items-center px-3 sm:px-4 py-3 rounded-lg"
            style={{ backgroundColor: 'var(--background)', border: '1px solid var(--border)' }}
        >
            <Link href={`/student/${match.rollNo}`} className="min-w-0 col-span-2 sm:col-span-1 group">
                <p className="font-semibold text-sm truncate group-hover:underline" style={{ color: 'var(--text-primary)' }}>
                    {match.name}
                </p>
                <p className="text-xs mono" style={{ color: 'var(--text-secondary)' }}>
                    {match.rollNo} · {match.branch_code} · {match.year_of_study}
                </p>
            </Link>
            <div className="hidden sm:block">
                <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>Rank</p>
                <p className="font-bold text-base tabular-nums" style={{ color: 'var(--text-primary)' }}>#{match.overall_rank ?? match.rank}</p>
            </div>
            <div className="self-start">
                <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>CGPA</p>
                <p className="font-bold text-base tabular-nums" style={{ color: 'var(--text-primary)' }}>{formatGrade(match.cgpa, 2)}</p>
            </div>
            <div className="self-start min-w-0">
                <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>After drop</p>
                <DropFigure match={match} mode={mode} onLoad={() => onLoadDrop(match.rollNo)} />
            </div>
        </div>
    );
}

function EntryCard({ entry, res, mode, onLoadDrops }: {
    entry: ParsedEntry;
    res?: Resolution;
    mode: DropMode;
    onLoadDrops: (entryId: number, rollNos: string[]) => void;
}) {
    if (!res) return null;
    const unloaded = res.matches.filter((m) => !m.drop).map((m) => m.rollNo);
    return (
        <div className="card p-3 sm:p-4 space-y-2.5">
            <div className="flex items-center justify-between gap-3">
                <p className="text-xs mono truncate" style={{ color: 'var(--text-secondary)' }} title={entry.raw}>
                    {entry.raw}
                </p>
                <div className="shrink-0"><StatusBadge res={res} /></div>
            </div>

            {res.matches.length > 0 && (
                <div className="space-y-1.5">
                    {res.status === 'ambiguous' && (
                        <div className="flex flex-wrap items-center justify-between gap-2">
                            <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                                {res.partial
                                    ? `No exact match for “${entry.name}”. First-name matches:`
                                    : `${res.totalMatches} students match this name. Pick the right one:`}
                            </p>
                            {unloaded.length > 1 && (
                                <button type="button" onClick={() => onLoadDrops(entry.id, unloaded)} className="btn-ghost" style={{ height: 36 }}>
                                    Show drop CGPA
                                </button>
                            )}
                        </div>
                    )}
                    {res.matches.map(m => (
                        <MatchRow key={m.rollNo} match={m} mode={mode} onLoadDrop={(rollNo) => onLoadDrops(entry.id, [rollNo])} />
                    ))}
                    {res.totalMatches > res.matches.length && (
                        <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                            + {res.totalMatches - res.matches.length} more. Narrow it down on the{' '}
                            <Link href={`/result?name=${encodeURIComponent(entry.name ?? '')}`} className="underline">results page</Link>
                        </p>
                    )}
                </div>
            )}

            {res.status === 'notfound' && (
                <p className="text-sm inline-flex items-center gap-1.5" style={{ color: 'var(--text-secondary)' }}>
                    <AlertCircle size={14} className="shrink-0" style={{ color: 'var(--danger)' }} />
                    {entry.roll && entry.name
                        ? `No student with roll no ${entry.roll}, and no name match for “${entry.name}” either.`
                        : entry.roll
                            ? `No student with roll no ${entry.roll}. Check for typos.`
                            : `Couldn't find “${entry.name}”. Try their roll number.`}
                </p>
            )}
        </div>
    );
}

export function BulkLookupClient() {
    const { college } = useCollege();
    const [text, setText] = useState('');
    const [entries, setEntries] = useState<ParsedEntry[]>([]);
    const [results, setResults] = useState<Record<number, Resolution>>({});
    const [resolving, setResolving] = useState(false);
    const [copied, setCopied] = useState(false);
    const [sortBy, setSortBy] = useState<SortMode>('input');
    const [dropMode, setDropMode] = useState<DropMode>('auto');
    const [yearFilter, setYearFilter] = useState('All');
    const [hydrated, setHydrated] = useState(false);

    // Restore a previous session (e.g. after opening a profile and coming back)
    useEffect(() => {
        try {
            const saved = sessionStorage.getItem(STORAGE_KEY);
            if (saved) {
                const state = JSON.parse(saved);
                if (typeof state.text === 'string') setText(state.text);
                if (Array.isArray(state.entries)) setEntries(state.entries);
                if (state.results) setResults(dropUnfinished(state.results));
                if (SORT_MODES.some(m => m.value === state.sortBy)) setSortBy(state.sortBy);
                if (DROP_MODES.some(m => m.value === state.dropMode)) setDropMode(state.dropMode);
                if (typeof state.yearFilter === 'string' && YEAR_OPTIONS.includes(state.yearFilter)) setYearFilter(state.yearFilter);
            }
        } catch {
            // corrupt or unavailable storage — start fresh
        }
        setHydrated(true);
    }, []);

    useEffect(() => {
        if (!hydrated || resolving) return;
        try {
            sessionStorage.setItem(STORAGE_KEY, JSON.stringify({ text, entries, results, sortBy, dropMode, yearFilter }));
        } catch {
            // storage full or unavailable — persistence is best-effort
        }
    }, [hydrated, resolving, text, entries, results, sortBy, dropMode, yearFilter]);

    const preview = useMemo(() => {
        const parsed = parseRoster(text);
        return {
            total: parsed.length,
            rolls: parsed.filter(e => e.roll).length,
            names: parsed.filter(e => !e.roll).length,
        };
    }, [text]);

    const handleResolve = async () => {
        const parsed = parseRoster(text).slice(0, MAX_ENTRIES);
        if (parsed.length === 0) return;

        setEntries(parsed);
        const initial: Record<number, Resolution> = {};
        for (const e of parsed) initial[e.id] = { status: 'pending', matches: [], totalMatches: 0 };
        setResults(initial);
        setResolving(true);

        await runPool(parsed, CONCURRENCY, async (entry) => {
            const res = await resolveEntry(entry, college, yearFilter);
            setResults(prev => ({ ...prev, [entry.id]: res }));
        });
        setResolving(false);
    };

    const handleLoadDrops = async (entryId: number, rollNos: string[]) => {
        const setDrop = (rollNo: string, drop: DropSummary) => setResults(prev => {
            const res = prev[entryId];
            if (!res) return prev; // cleared meanwhile
            return { ...prev, [entryId]: { ...res, matches: res.matches.map(m => (m.rollNo === rollNo ? { ...m, drop } : m)) } };
        });
        rollNos.forEach(rollNo => setDrop(rollNo, { state: 'loading' }));
        await runPool(rollNos, CONCURRENCY, async rollNo => setDrop(rollNo, await loadDrops(rollNo, college)));
    };

    const handleClear = () => {
        setText('');
        setEntries([]);
        setResults({});
    };

    const done = entries.length > 0 && entries.every(e => results[e.id]?.status !== 'pending');
    const doneCount = entries.filter(e => results[e.id] && results[e.id].status !== 'pending').length;
    const foundCount = entries.filter(e => results[e.id]?.status === 'found').length;
    const ambiguousCount = entries.filter(e => results[e.id]?.status === 'ambiguous').length;
    const notFoundCount = entries.filter(e => results[e.id]?.status === 'notfound').length;

    // Rank sort uses each entry's best-ranked match; unresolved entries go last
    const rankOf = (e: ParsedEntry) => {
        const matches = results[e.id]?.matches ?? [];
        if (matches.length === 0) return Infinity;
        return Math.min(...matches.map(s => s.overall_rank ?? s.rank ?? Infinity));
    };

    // Highest after-drop CGPA among an entry's matches; entries without one go last
    const afterDropOf = (e: ParsedEntry) =>
        Math.max(-1, ...(results[e.id]?.matches ?? []).map(m => dropResult(m, dropMode)?.cgpa ?? -1));

    const displayEntries = useMemo(() => {
        if (sortBy === 'drop') return [...entries].sort((a, b) => afterDropOf(b) - afterDropOf(a));
        if (sortBy !== 'rank') return entries;
        return [...entries].sort((a, b) => rankOf(a) - rankOf(b));
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [entries, results, sortBy, dropMode]);

    // Branch view: sections keyed by the best match's branch (rank-sorted
    // inside each), with unresolved entries collected at the end
    const branchGroups = useMemo(() => {
        if (sortBy !== 'branch') return null;
        const groups = new Map<string, ParsedEntry[]>();
        for (const e of entries) {
            const best = results[e.id]?.matches?.[0];
            const key = best ? best.branch_code : 'Not found';
            if (!groups.has(key)) groups.set(key, []);
            groups.get(key)!.push(e);
        }
        return [...groups.entries()]
            .sort(([a], [b]) => (a === 'Not found' ? 1 : b === 'Not found' ? -1 : a.localeCompare(b)))
            .map(([branch, list]) => ({ branch, entries: list.sort((a, b) => rankOf(a) - rankOf(b)) }));
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [entries, results, sortBy]);

    const resolvedRolls = entries
        .filter(e => results[e.id]?.status === 'found')
        .map(e => results[e.id].matches[0].rollNo);

    const handleCopy = async () => {
        try {
            await navigator.clipboard.writeText(resolvedRolls.join('\n'));
            setCopied(true);
            setTimeout(() => setCopied(false), 1500);
        } catch {
            // clipboard unavailable — nothing to do
        }
    };

    return (
        <div className="space-y-6">
            {/* ── Input ── */}
            <div className="card p-4 sm:p-5 space-y-3">
                <textarea
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    placeholder={PLACEHOLDER}
                    rows={10}
                    spellCheck={false}
                    className="input w-full font-mono text-sm resize-y"
                    style={{ minHeight: '200px', lineHeight: 1.7 }}
                />
                <div className="flex flex-wrap items-center gap-3">
                    <button
                        onClick={handleResolve}
                        disabled={preview.total === 0 || resolving}
                        className="btn-accent inline-flex items-center gap-2"
                        style={{ opacity: preview.total === 0 || resolving ? 0.5 : 1 }}
                    >
                        {resolving ? <Loader2 size={15} className="animate-spin" /> : <ClipboardList size={15} />}
                        {resolving ? `Resolving ${doneCount}/${entries.length}…` : 'Find everyone'}
                    </button>
                    <label className="flex items-center gap-1.5 text-xs" style={{ color: 'var(--text-secondary)' }}>
                        Year
                        <select
                            value={yearFilter}
                            onChange={(e) => setYearFilter(e.target.value)}
                            disabled={resolving}
                            className="input py-1 px-2 text-xs w-auto"
                        >
                            {YEAR_OPTIONS.map(y => <option key={y} value={y}>{y}</option>)}
                        </select>
                    </label>
                    {text && (
                        <button onClick={handleClear} className="btn-ghost" disabled={resolving}>
                            Clear
                        </button>
                    )}
                    {preview.total > 0 && (
                        <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
                            Detected <strong style={{ color: 'var(--text-secondary)' }}>{preview.total}</strong> {preview.total === 1 ? 'entry' : 'entries'}
                            {' · '}{preview.rolls} with roll no{' · '}{preview.names} by name
                            {preview.total > MAX_ENTRIES && ` (first ${MAX_ENTRIES} will be looked up)`}
                            {yearFilter !== 'All' && ` · batch ${yearFilter} preferred for name matches`}
                        </span>
                    )}
                </div>
            </div>

            {/* ── Summary + actions ── */}
            {entries.length > 0 && (
                <div className="flex flex-wrap items-center gap-2">
                    <span className="badge badge-success">{foundCount} found</span>
                    {ambiguousCount > 0 && <span className="badge badge-warning">{ambiguousCount} need a pick</span>}
                    {notFoundCount > 0 && <span className="badge badge-danger">{notFoundCount} not found</span>}
                    <div className="flex-1" />
                    {done && resolvedRolls.length > 0 && (
                        <button onClick={handleCopy} className="btn-ghost inline-flex items-center gap-1.5 text-xs">
                            {copied ? <Check size={13} style={{ color: 'var(--success)' }} /> : <Copy size={13} />}
                            {copied ? 'Copied!' : `Copy ${resolvedRolls.length} roll no${resolvedRolls.length === 1 ? '' : 's'}`}
                        </button>
                    )}
                    {done && resolvedRolls.length >= 2 && resolvedRolls.length <= 10 && (
                        <Link href={`/compare?rolls=${resolvedRolls.join(',')}`} className="btn-ghost inline-flex items-center gap-1.5 text-xs">
                            Compare all <ArrowRight size={13} />
                        </Link>
                    )}
                </div>
            )}

            {entries.length > 0 && (
                <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
                    <div className="flex items-center gap-2">
                        <span className="text-sm font-medium" style={{ color: 'var(--text-secondary)' }}>Drops</span>
                        <Segmented label="Subjects to drop" options={DROP_MODES} value={dropMode} onChange={setDropMode} />
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-medium" style={{ color: 'var(--text-secondary)' }}>Sort</span>
                        <Segmented label="Sort results" options={SORT_MODES} value={sortBy} onChange={setSortBy} />
                    </div>
                    {dropMode === 'auto' && (
                        <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>Auto: 2 drops for 4th year, 1 for everyone else.</p>
                    )}
                </div>
            )}

            {/* ── Per-entry results ── */}
            {entries.length > 0 && (branchGroups ? (
                <div className="space-y-6">
                    {branchGroups.map(group => (
                        <div key={group.branch} className="space-y-3">
                            <div className="flex items-center gap-2">
                                <span className="section-label">{group.branch}</span>
                                <span className="badge badge-neutral">{group.entries.length}</span>
                            </div>
                            {group.entries.map(entry => (
                                <EntryCard key={entry.id} entry={entry} res={results[entry.id]} mode={dropMode} onLoadDrops={handleLoadDrops} />
                            ))}
                        </div>
                    ))}
                </div>
            ) : (
                <div className="space-y-3">
                    {displayEntries.map(entry => (
                        <EntryCard key={entry.id} entry={entry} res={results[entry.id]} mode={dropMode} onLoadDrops={handleLoadDrops} />
                    ))}
                </div>
            ))}
        </div>
    );
}
