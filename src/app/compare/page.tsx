import { pageSeo } from '@/lib/seo';
import { ToolGuide } from '@/components/content/ToolGuide';

export const metadata = pageSeo({
    title: 'Compare NSUT & DTU Students by SGPA',
    description: 'Put up to 10 NSUT, DTU or IGDTUW students side by side and compare CGPA, rank and SGPA for every semester.',
    path: '/compare',
});

import { CompareSearchForm } from '@/components/CompareSearchForm';
import { CompareGate } from '@/components/CompareGate';
import { CompareResultsClient } from '@/components/CompareResultsClient';
import { PageHeader } from '@/components/PageHeader';

export default async function ComparePage({ searchParams }: { searchParams: Promise<{ rolls?: string }> }) {
    const params = await searchParams;
    const rollsArray = params.rolls ? params.rolls.split(',').filter(Boolean) : [];

    if (rollsArray.length === 0) {
        return (
            <>
                <CompareGate />
                <ToolGuide tool="compare" />
            </>
        );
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
