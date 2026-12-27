import { pageSeo } from '@/lib/seo';
import { ToolGuide } from '@/components/content/ToolGuide';

export const metadata = pageSeo({
    title: 'Find Your Academic Twin at NSUT or DTU',
    description: 'Find the NSUT, DTU or IGDTUW students whose SGPA pattern, subjects and grades are closest to yours.',
    path: '/twin',
});

import TwinClient from '@/components/TwinClient';

export default function TwinPage() {
    return (
        <>
            <TwinClient />
            <ToolGuide tool="twin" />
        </>
    );
}
