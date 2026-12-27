import { RotateCcw, X } from 'lucide-react';
import { gradeColor } from '@/lib/grades';
import { isDroppable, type Edits, type PlaygroundSemester } from '@/lib/playground';
import { formatGrade } from '@/lib/utils';

const POINT_OPTIONS = [10, 9, 8, 7, 6, 5, 4, 0];
const CREDIT_OPTIONS = [0, 1, 2, 3, 4, 5, 6, 8, 10, 12];

const withValue = (options: number[], ...values: (number | null)[]) =>
    Array.from(new Set([...options, ...values.filter((v): v is number => v !== null)]));

function Field({ label, value, options, changed, disabled, onChange }: {
    label: string;
    value: number | null;
    options: number[];
    changed: boolean;
    disabled: boolean;
    onChange: (n: number) => void;
}) {
    return (
        <select
            aria-label={label}
            value={value ?? ''}
            disabled={disabled}
            onChange={(e) => onChange(Number(e.target.value))}
            className="h-10 w-full rounded-lg text-sm font-semibold text-center tabular-nums cursor-pointer disabled:cursor-not-allowed"
            style={{
                color: changed ? 'var(--accent)' : 'var(--text-primary)',
                backgroundColor: changed ? 'var(--accent-light)' : 'var(--background)',
                border: `1px solid ${changed ? 'var(--accent)' : 'var(--border-strong)'}`,
            }}
        >
            {value === null && <option value="" disabled>—</option>}
            {options.map((n) => <option key={n} value={n}>{n}</option>)}
        </select>
    );
}

const COLS = 'grid grid-cols-[minmax(0,1fr)_4rem_4rem_2.75rem] gap-2 items-center';

export function SemesterCard({ semester, sgpa, changed, edits, dropped, dropsFull, recommended, onPoints, onCredits, onToggleDrop }: {
    semester: PlaygroundSemester;
    sgpa: number;
    changed: boolean;
    edits: Edits;
    dropped: string[];
    dropsFull: boolean;
    recommended: ReadonlySet<string>;
    onPoints: (key: string, points: number) => void;
    onCredits: (key: string, credits: number) => void;
    onToggleDrop: (key: string) => void;
}) {
    // Guesses that don't add up to the official total are worth correcting by hand.
    const estimate = semester.subjects.some((s) => s.estimated)
        ? semester.subjects.reduce((sum, s) => sum + (edits.credits[s.key] ?? s.credits), 0)
        : null;
    const mismatch = estimate !== null && semester.creditsRegistered > 0 && estimate !== semester.creditsRegistered;

    return (
        <section className="card overflow-hidden" aria-label={`Semester ${semester.semester}`}>
            <div className="flex items-center justify-between px-3 sm:px-4 py-2.5 border-b" style={{ borderColor: 'var(--border)', backgroundColor: 'var(--background)' }}>
                <h3 className="font-bold text-sm" style={{ color: 'var(--text-primary)' }}>Semester {semester.semester}</h3>
                <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                    SGPA <strong className="tabular-nums" style={{ color: changed ? 'var(--accent)' : 'var(--text-primary)' }}>{formatGrade(sgpa, 2)}</strong>
                </p>
            </div>
            <div className="px-3 sm:px-4 pb-2">
                <div className={`${COLS} py-2 text-xs font-semibold`} style={{ color: 'var(--text-secondary)' }} aria-hidden>
                    <span>Subject</span><span className="text-center">Points</span><span className="text-center">Credits</span><span className="text-center">Drop</span>
                </div>
                <ul>
                    {semester.subjects.map((s) => {
                        const isDropped = dropped.includes(s.key);
                        const points = edits.points[s.key] ?? s.points;
                        const credits = edits.credits[s.key] ?? s.credits;
                        const canDrop = isDropped || (isDroppable(s, edits) && !dropsFull);
                        const creditsEdited = credits !== s.credits;
                        return (
                            <li key={s.key} className={`${COLS} py-1.5 border-t`} style={{ borderColor: 'var(--border)' }}>
                                <div className="min-w-0" style={{ opacity: isDropped ? 0.6 : 1 }}>
                                    <p className="mono font-semibold truncate" title={s.code}
                                        style={{ color: 'var(--text-primary)', textDecoration: isDropped ? 'line-through' : undefined }}>
                                        {s.code}
                                    </p>
                                    <p className="text-xs truncate" style={{ color: 'var(--text-secondary)' }}>
                                        <span className="font-bold" style={{ color: gradeColor(s.grade) }}>{s.grade || 'No grade'}</span>
                                        {s.estimated && !creditsEdited && <span title="Credits estimated from the subject code"> · est.</span>}
                                        {recommended.has(s.key) && !isDropped && <strong style={{ color: 'var(--accent)' }}> · best drop</strong>}
                                    </p>
                                </div>
                                <Field label={`${s.code} grade points`} value={points} disabled={isDropped}
                                    options={withValue(POINT_OPTIONS, s.points, points)} changed={points !== s.points}
                                    onChange={(n) => onPoints(s.key, n)} />
                                <Field label={`${s.code} credits`} value={credits} disabled={isDropped}
                                    options={withValue(CREDIT_OPTIONS, s.credits, credits).sort((a, b) => a - b)} changed={creditsEdited}
                                    onChange={(n) => onCredits(s.key, n)} />
                                <button
                                    type="button"
                                    onClick={() => onToggleDrop(s.key)}
                                    disabled={!canDrop}
                                    aria-pressed={isDropped}
                                    aria-label={isDropped ? `Restore ${s.code}` : `Drop ${s.code}`}
                                    title={isDropped ? 'Restore' : canDrop ? 'Drop' : dropsFull ? 'Restore a dropped subject first' : 'Does not affect CGPA'}
                                    className="h-10 w-11 rounded-lg flex items-center justify-center transition-colors cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed"
                                    style={{
                                        color: isDropped ? 'var(--danger)' : 'var(--text-secondary)',
                                        backgroundColor: isDropped ? 'var(--danger-bg)' : 'transparent',
                                        border: `1px solid ${isDropped ? 'var(--danger)' : 'var(--border)'}`,
                                    }}
                                >
                                    {isDropped ? <RotateCcw size={15} /> : <X size={16} />}
                                </button>
                            </li>
                        );
                    })}
                </ul>
                {mismatch && (
                    <p className="text-xs py-2 border-t" style={{ color: 'var(--warning)', borderColor: 'var(--border)' }}>
                        Estimated credits add up to {estimate}, but the result says {semester.creditsRegistered}. Correct them above for a more accurate CGPA.
                    </p>
                )}
            </div>
        </section>
    );
}
