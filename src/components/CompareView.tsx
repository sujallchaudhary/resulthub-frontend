"use client";

import { useMemo, type ReactNode } from 'react';
import { useSearchParams } from 'next/navigation';
import { CompareSearchForm } from '@/components/CompareSearchForm';
import { CompareResultsClient } from '@/components/CompareResultsClient';
import { PageHeader } from '@/components/PageHeader';

const MAX_ROLLS = 10;

/** Shows the students in ?rolls=, or `empty` when there are none. */
export function CompareView({ empty }: { empty: ReactNode }) {
    const param = useSearchParams().get('rolls') ?? '';
    const rolls = useMemo(() => param.split(',').filter(Boolean).slice(0, MAX_ROLLS), [param]);

    if (rolls.length === 0) return empty;

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-5">
            <PageHeader title="Compare" description="Up to 10 students side by side." />

            <CompareSearchForm />

            <CompareResultsClient rolls={rolls} />
        </div>
    );
}
