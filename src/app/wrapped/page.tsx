import { pageSeo } from '@/lib/seo';
import { ToolGuide } from '@/components/content/ToolGuide';

export const metadata = pageSeo({
    title: 'Semester Wrapped: Your NSUT or DTU Recap',
    description: 'Turn your NSUT, DTU or IGDTUW semester into a short story with your SGPA, best subjects and batch standing, and a card to share.',
    path: '/wrapped',
});

import { WrappedClient } from '@/components/WrappedClient';

export default function WrappedPage() {
    return (
        <>
            <WrappedClient />
            <ToolGuide tool="wrapped" />
        </>
    );
}
