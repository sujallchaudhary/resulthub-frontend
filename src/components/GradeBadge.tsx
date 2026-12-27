import { gradeColor, gradeTint } from '@/lib/grades';

export function GradeBadge({ grade }: { grade: string }) {
    return (
        <span
            className="inline-flex items-center justify-center min-w-8 px-2 py-0.5 rounded-md text-xs font-bold"
            style={{ backgroundColor: gradeTint(grade), color: gradeColor(grade) }}
        >
            {grade || '—'}
        </span>
    );
}
