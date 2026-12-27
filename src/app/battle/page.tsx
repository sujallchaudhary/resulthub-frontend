import { pageSeo } from '@/lib/seo';
import { ToolGuide } from '@/components/content/ToolGuide';

export const metadata = pageSeo({
    title: 'Branch vs Branch: NSUT & DTU CGPA Battle',
    description: 'Compare two branches or two batches at NSUT, DTU or IGDTUW on average CGPA, highest CGPA and number of top performers.',
    path: '/battle',
});

import BattleClient from "@/components/BattleClient";

export default function BattlePage() {
    return (
        <>
            <BattleClient />
            <ToolGuide tool="battle" />
        </>
    );
}
