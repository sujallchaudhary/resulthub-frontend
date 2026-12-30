import { Suspense } from 'react';
import { pageSeo } from '@/lib/seo';
import { ToolGuide } from '@/components/content/ToolGuide';
import { CompareGate } from '@/components/CompareGate';
import { CompareView } from '@/components/CompareView';

export const metadata = pageSeo({
    title: 'Compare NSUT & DTU Students by SGPA',
    description: 'Put up to 10 NSUT, DTU or IGDTUW students side by side and compare CGPA, rank and SGPA for every semester.',
    path: '/compare',
});

// ?rolls= is read in the browser, so one cached page serves every comparison.
export default function ComparePage() {
    const empty = (
        <>
            <CompareGate />
            <ToolGuide tool="compare" />
        </>
    );
    return (
        <Suspense fallback={empty}>
            <CompareView empty={empty} />
        </Suspense>
    );
}
