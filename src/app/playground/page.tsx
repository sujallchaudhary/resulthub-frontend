import { pageSeo } from '@/lib/seo';
import { ToolGuide } from '@/components/content/ToolGuide';
import { PlaygroundEntry } from '@/components/playground/PlaygroundEntry';

export const metadata = pageSeo({
    title: 'CGPA Playground: Subject Drop Simulator',
    description: 'See how dropping one or two subjects or changing a grade moves your CGPA, and find the SGPA you need for a target. For NSUT, DTU and IGDTUW.',
    path: '/playground',
});

export default function PlaygroundPage() {
    return (
        <>
            <PlaygroundEntry />
            <ToolGuide tool="playground" />
        </>
    );
}
