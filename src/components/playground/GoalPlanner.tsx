"use client";

import { useState } from 'react';
import { Goal } from 'lucide-react';
import { formatGrade } from '@/lib/utils';

interface GoalPlannerProps {
    currentCGPA: number;
    creditsSoFar: number;
    bestSgpa?: number;
    avgSgpa?: number;
    avgCredits: number;
    currentSemester: number;
}

const clamp = (n: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, n));
const round2 = (n: number) => Math.round(n * 100) / 100;

// Keeps exactly what the user types on screen (a trailing "." or an empty box survives
// re-renders) and only clamps once the field loses focus.
function NumberField({ label, text, onText, onCommit, decimal }: {
    label: string;
    text: string;
    onText: (raw: string) => void;
    onCommit: (n: number) => void;
    decimal?: boolean;
}) {
    const pattern = decimal ? /^\d*\.?\d*$/ : /^\d*$/;
    return (
        <label className="block">
            <span className="text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>{label}</span>
            <input
                type="text"
                inputMode={decimal ? 'decimal' : 'numeric'}
                value={text}
                onChange={(e) => { if (pattern.test(e.target.value)) onText(e.target.value); }}
                onBlur={() => { const n = parseFloat(text); if (Number.isFinite(n)) onCommit(n); }}
                className="input mt-1 mono"
            />
        </label>
    );
}

function SgpaScale({ value, avg, best }: { value: number; avg?: number; best?: number }) {
    const left = (v: number) => `${clamp(v * 10, 0, 100)}%`;
    return (
        <div className="mt-4">
            <div className="relative h-2 rounded-full" style={{ backgroundColor: 'var(--border)' }}>
                <div className="h-full rounded-full transition-all" style={{ width: left(value), backgroundColor: 'var(--accent)' }} />
                {[avg, best].map((v, i) => v !== undefined && (
                    <span key={i} className="absolute top-1/2 w-0.5 h-4 -translate-x-1/2 -translate-y-1/2"
                        style={{ left: left(v), backgroundColor: i ? 'var(--text-primary)' : 'var(--text-muted)' }} />
                ))}
            </div>
            <p className="flex justify-between text-xs mt-2" style={{ color: 'var(--text-secondary)' }}>
                {avg !== undefined && <span>Your average <strong className="mono">{formatGrade(avg, 2)}</strong></span>}
                {best !== undefined && <span>Your best <strong className="mono">{formatGrade(best, 2)}</strong></span>}
            </p>
        </div>
    );
}

export function GoalPlanner({ currentCGPA, creditsSoFar, bestSgpa, avgSgpa, avgCredits, currentSemester }: GoalPlannerProps) {
    // Most students plan for the end of an 8-semester degree.
    const defaultSem = Math.max(8, currentSemester + 1);
    const [targetText, setTargetText] = useState(() => {
        // Start on a reachable target: +0.3, or halfway to the best possible finish if that's closer.
        const ahead = (defaultSem - currentSemester) * (avgCredits || 22);
        const ceiling = (currentCGPA * creditsSoFar + 10 * ahead) / (creditsSoFar + ahead);
        return formatGrade(round2(Math.min(currentCGPA + 0.3, (currentCGPA + ceiling) / 2)), 2);
    });
    const [semText, setSemText] = useState(() => String(defaultSem));
    const [creditsText, setCreditsText] = useState(() => String(avgCredits || 22));

    const target = clamp(parseFloat(targetText) || 0, 0, 10);
    const targetSem = Math.max(currentSemester + 1, parseInt(semText, 10) || currentSemester + 1);
    const semCredits = Math.max(1, parseInt(creditsText, 10) || 1);
    const semsLeft = targetSem - currentSemester;
    const newCredits = semsLeft * semCredits;
    const required = (target * (creditsSoFar + newCredits) - currentCGPA * creditsSoFar) / newCredits;

    const reached = required <= 0;
    const impossible = required > 10;
    const plural = semsLeft > 1 ? 's' : '';

    const quickTargets = Array.from(new Set(
        [round2(currentCGPA + 0.2), bestSgpa, 8, 8.5, 9, 9.5]
            .filter((v): v is number => v !== undefined && v > currentCGPA && v <= 10)
            .map(round2),
    )).sort((a, b) => a - b).slice(0, 4);

    let context: string | null = null;
    if (!reached && !impossible && bestSgpa !== undefined && avgSgpa !== undefined) {
        if (required > bestSgpa + 0.01) context = 'Higher than your best semester so far.';
        else if (required <= avgSgpa + 0.01) context = 'At or below what you usually score.';
        else context = 'Above your average, but you have scored this before.';
    }

    return (
        <section className="card p-4 sm:p-5" aria-labelledby="goal-heading">
            <h2 id="goal-heading" className="flex items-center gap-2 font-bold" style={{ color: 'var(--text-primary)' }}>
                <Goal size={17} style={{ color: 'var(--accent)' }} /> Goal planner
            </h2>
            <p className="text-sm mt-1 mb-4" style={{ color: 'var(--text-secondary)' }}>
                The SGPA you need each semester to reach a target, counting any changes you made here.
            </p>

            <NumberField label="Target CGPA" text={targetText} onText={setTargetText} decimal
                onCommit={(n) => setTargetText(formatGrade(clamp(n, 0, 10), 2))} />
            {quickTargets.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mt-2">
                    {quickTargets.map((t) => (
                        <button key={t} type="button" onClick={() => setTargetText(formatGrade(t, 2))}
                            aria-pressed={Math.abs(target - t) < 0.005}
                            className={`pill-toggle ${Math.abs(target - t) < 0.005 ? 'active' : ''}`}>
                            {formatGrade(t, 2)}
                        </button>
                    ))}
                </div>
            )}
            <div className="grid grid-cols-2 gap-3 mt-3">
                <NumberField label="By end of sem" text={semText} onText={setSemText}
                    onCommit={(n) => setSemText(String(clamp(Math.round(n), currentSemester + 1, currentSemester + 8)))} />
                <NumberField label="Credits per sem" text={creditsText} onText={setCreditsText}
                    onCommit={(n) => setCreditsText(String(clamp(Math.round(n), 1, 40)))} />
            </div>

            <div className="mt-4 p-4 rounded-xl" aria-live="polite"
                style={{ backgroundColor: reached ? 'var(--success-bg)' : impossible ? 'var(--danger-bg)' : 'var(--accent-light)' }}>
                {reached ? (
                    <p className="text-sm font-semibold" style={{ color: 'var(--success)' }}>You&apos;re already there. Any passing semester keeps you above {formatGrade(target, 2)}.</p>
                ) : impossible ? (
                    <p className="text-sm font-semibold" style={{ color: 'var(--danger)' }}>
                        Out of reach by sem {targetSem}: even a 10.00 every semester falls short of {formatGrade(target, 2)}.
                    </p>
                ) : (
                    <>
                        <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>You need an average SGPA of</p>
                        <p className="font-black text-3xl mt-0.5 tabular-nums" style={{ color: 'var(--accent)' }}>{required.toFixed(2)}</p>
                        <p className="text-sm mt-0.5" style={{ color: 'var(--text-secondary)' }}>
                            for {semsLeft} semester{plural}{context && <>. {context}</>}
                        </p>
                        <SgpaScale value={required} avg={avgSgpa} best={bestSgpa} />
                    </>
                )}
            </div>
        </section>
    );
}
