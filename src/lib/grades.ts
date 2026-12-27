// Grade scales and colours shared by every public page.

/** Best → worst across NSUT / DTU (O on top) and IGDTUW (A+ on top). */
export const GRADE_ORDER = ['O', 'A+', 'A', 'B+', 'B', 'C+', 'C', 'D', 'P', 'F', 'FD', 'AB'];

const DEFAULT_POINTS: Record<string, number> = {
    O: 10, 'A+': 9, A: 8, 'B+': 7, B: 6, C: 5, D: 4, P: 4, F: 0, FD: 0, AB: 0,
};
const IGDTUW_POINTS: Record<string, number> = {
    'A+': 10, A: 9, 'B+': 8, B: 7, 'C+': 6, C: 5, D: 4, F: 0, AB: 0,
};
const FAIL_GRADES = new Set(['F', 'FD', 'AB']);

export function normalizeGrade(raw: string | null | undefined): string {
    const g = (raw ?? '').toString().trim().toUpperCase();
    return g === '0' ? 'O' : g;
}

/**
 * Grade points for a result row, or null when there is no real result (RL, blank).
 * `marks` holds the official points, so it wins; a pass with 0 marks is a bad import
 * and falls back to the college's scale.
 */
export function gradePoints(grade: string, marks: number | string | null | undefined, college: string): number | null {
    const g = normalizeGrade(grade);
    const scale = college === 'igdtuw' ? IGDTUW_POINTS : DEFAULT_POINTS;
    if (!(g in scale)) return null;
    if (FAIL_GRADES.has(g)) return 0;
    const m = typeof marks === 'number' ? marks : parseFloat(marks ?? '');
    return Number.isFinite(m) && m > 0 && m <= 10 ? m : scale[g];
}

const GRADE_TOKENS: Record<string, string> = {
    O: 'top', 'A+': 'high', A: 'good', 'B+': 'fair', B: 'mid', 'C+': 'low', C: 'low',
    D: 'poor', P: 'pass', F: 'fail', FD: 'fail', AB: 'fail',
};

/** Theme-aware colour for a letter grade (see --grade-* in globals.css). */
export function gradeColor(grade: string | null | undefined): string {
    const token = GRADE_TOKENS[normalizeGrade(grade)];
    return token ? `var(--grade-${token})` : 'var(--text-secondary)';
}

export function gradeTint(grade: string | null | undefined): string {
    return `color-mix(in srgb, ${gradeColor(grade)} 12%, transparent)`;
}
