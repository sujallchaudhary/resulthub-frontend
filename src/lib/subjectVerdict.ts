/** Theme-aware colours for a subject verdict. */
export const VERDICT_STYLES: Record<string, { bg: string; text: string }> = {
    'Safe Pick': { bg: 'var(--success-bg)', text: 'var(--success)' },
    'Moderate Pick': { bg: 'var(--warning-bg)', text: 'var(--warning)' },
    'Risky Pick': { bg: 'var(--danger-bg)', text: 'var(--danger)' },
};

export const verdictStyle = (label: string) => VERDICT_STYLES[label] ?? VERDICT_STYLES['Moderate Pick'];
