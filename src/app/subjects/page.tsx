import { pageSeo } from '@/lib/seo';
import { ToolGuide } from '@/components/content/ToolGuide';
import { SubjectAnalyticsClient } from '@/components/SubjectAnalyticsClient';

export const metadata = pageSeo({
    title: 'NSUT & DTU Subject Difficulty & Pass Rates',
    description: 'Look up an NSUT, DTU or IGDTUW subject code to see its grade distribution, pass rate and difficulty before you decide to take it.',
    path: '/subjects',
});

export default function SubjectsPage() {
    return (
        <>
            <SubjectAnalyticsClient />
            <ToolGuide tool="subjects" />
        </>
    );
}
