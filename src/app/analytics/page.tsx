import { pageSeo } from '@/lib/seo';
import { ToolGuide } from '@/components/content/ToolGuide';

export const metadata = pageSeo({
    title: 'NSUT & DTU Analytics: CGPA and Toppers',
    description: 'CGPA spread, branch averages, grade distribution and toppers for each NSUT, DTU and IGDTUW batch, worked out from real results.',
    path: '/analytics',
});

import AnalyticsDashboardClient from '@/components/AnalyticsDashboardClient';

export default function AnalyticsDashboard() {
    return (
        <>
            <AnalyticsDashboardClient />
            <ToolGuide tool="analytics" />
        </>
    );
}
