import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Compare DTU & NSUT Students — SGPA Comparison',
  description:
    'Compare DTU, NSUT & IGDTUW students side by side on Result Hub — SGPA across every semester, subject grades, and rank, all in one view.',
  alternates: { canonical: 'https://www.resulthubnsut.com/compare' },
};

import { CompareSearchForm } from '@/components/CompareSearchForm';
import { CompareGate } from '@/components/CompareGate';
import { CompareResultsClient } from '@/components/CompareResultsClient';
import { PageHeader } from '@/components/PageHeader';

export default async function ComparePage({ searchParams }: { searchParams: Promise<{ rolls?: string }> }) {
    const params = await searchParams;
    const rollsArray = params.rolls ? params.rolls.split(',').filter(Boolean) : [];

    if (rollsArray.length === 0) {
        return <CompareGate />;
    }

    const cappedRolls = rollsArray.slice(0, 10);

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-5">
            <PageHeader title="Compare" description="Up to 10 students side by side." />

            <CompareSearchForm />

            <CompareResultsClient rolls={cappedRolls} />
        </div>
    );
}
