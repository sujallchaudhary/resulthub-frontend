import { CgpaCalculator } from '@/components/CgpaCalculator';
import { ToolGuide } from '@/components/content/ToolGuide';
import { pageSeo } from '@/lib/seo';

export const metadata = pageSeo({
    title: 'NSUT & DTU CGPA Calculator (Free)',
    description: 'Work out your CGPA from the SGPA and credits of each semester. Free calculator for NSUT, DTU and IGDTUW students, with the formula explained.',
    path: '/tools/cgpa-calculator',
});

export default function CgpaCalculatorPage() {
    return (
        <>
            <CgpaCalculator />
            <ToolGuide tool="calculator" />
        </>
    );
}
