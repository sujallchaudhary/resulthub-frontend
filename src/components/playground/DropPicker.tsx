import { Check, Scissors } from 'lucide-react';
import { Segmented } from '@/components/Segmented';
import { formatDelta, formatSimulated, type DropCount, type DropRecommendation } from '@/lib/playground';

const OPTIONS: { value: DropCount; label: string }[] = [{ value: 1, label: '1' }, { value: 2, label: '2' }];

export function DropPicker({ count, onCount, defaultNote, recommendation, applied, onApply }: {
    count: DropCount;
    onCount: (count: DropCount) => void;
    /** Why this count was preselected, e.g. "3rd year students can drop 1". */
    defaultNote: string;
    recommendation: DropRecommendation | null;
    applied: boolean;
    onApply: () => void;
}) {
    return (
        <section className="card p-4 sm:p-5" aria-labelledby="drop-heading">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h2 id="drop-heading" className="font-bold" style={{ color: 'var(--text-primary)' }}>Subjects to drop</h2>
                    <p className="text-sm mt-0.5" style={{ color: 'var(--text-secondary)' }}>{defaultNote}</p>
                </div>
                <Segmented label="Subjects to drop" options={OPTIONS} value={count} onChange={onCount} />
            </div>

            <div className="mt-4 pt-4 border-t flex flex-wrap items-center justify-between gap-3" style={{ borderColor: 'var(--border)' }}>
                {recommendation ? (
                    <>
                        <div className="min-w-0">
                            <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                                Best drop: <strong style={{ color: 'var(--success)' }}>{formatSimulated(recommendation.newCGPA)} CGPA ({formatDelta(recommendation.cgpaDelta)})</strong>
                            </p>
                            <ul className="flex flex-wrap gap-x-4 gap-y-1 mt-1.5">
                                {recommendation.subjects.map((s) => (
                                    <li key={s.key} className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                                        <span className="mono font-bold" style={{ color: 'var(--text-primary)' }}>{s.code}</span> · Sem {s.semester} · {s.grade}
                                    </li>
                                ))}
                            </ul>
                        </div>
                        <button type="button" onClick={onApply} disabled={applied} className="btn-accent">
                            {applied ? <><Check size={15} /> Applied</> : <><Scissors size={15} /> Drop {recommendation.subjects.length > 1 ? 'both' : 'it'}</>}
                        </button>
                    </>
                ) : (
                    <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>No drop would raise this CGPA.</p>
                )}
            </div>
        </section>
    );
}
