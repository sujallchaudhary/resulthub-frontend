import { ArrowRight, RotateCcw } from 'lucide-react';
import { formatDelta, formatSimulated } from '@/lib/playground';
import { formatGrade } from '@/lib/utils';

export function ResultBar({ official, next, delta, changed, onReset }: {
    official: number;
    next: number;
    delta: number;
    changed: boolean;
    onReset: () => void;
}) {
    const color = !changed || Math.abs(delta) < 0.0005 ? 'var(--text-primary)' : delta > 0 ? 'var(--success)' : 'var(--danger)';
    return (
        <div className="sticky top-14 z-30 -mx-4 sm:mx-0 px-4 sm:px-5 py-3 border-y sm:border sm:rounded-xl flex items-center gap-3 sm:gap-6 shadow-sm"
            style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}>
            <div>
                <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>Actual</p>
                <p className="font-bold text-xl sm:text-2xl leading-tight tabular-nums" style={{ color: 'var(--text-secondary)' }}>{formatGrade(official, 2)}</p>
            </div>
            <ArrowRight size={18} className="shrink-0" style={{ color: 'var(--text-muted)' }} aria-hidden />
            <div aria-live="polite" className="flex items-end gap-2 sm:gap-3">
                <div>
                    <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>Playground</p>
                    <p className="font-black text-2xl sm:text-3xl leading-tight tabular-nums" style={{ color }}>{changed ? formatSimulated(next) : formatGrade(official, 2)}</p>
                </div>
                {changed && <p className="font-bold text-sm sm:text-base pb-0.5 tabular-nums" style={{ color }}>{formatDelta(delta)}</p>}
            </div>
            <button type="button" onClick={onReset} disabled={!changed} className="btn-ghost ml-auto">
                <RotateCcw size={14} /> Reset
            </button>
        </div>
    );
}
