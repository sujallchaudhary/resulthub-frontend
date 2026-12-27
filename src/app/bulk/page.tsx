import { pageSeo } from '@/lib/seo';
import { ToolGuide } from '@/components/content/ToolGuide';
import { BulkLookupClient } from '@/components/BulkLookupClient';
import { PageHeader } from '@/components/PageHeader';

export const metadata = pageSeo({
    title: 'Bulk Result Lookup by Name or Roll Number',
    description: 'Paste a list of NSUT, DTU or IGDTUW names, roll numbers or college emails and get every CGPA and rank, plus the CGPA after subject drops.',
    path: '/bulk',
});

export default function BulkLookupPage() {
    return (
        <>
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 space-y-5">
            <PageHeader
                title="Bulk lookup"
                description="Paste names, roll numbers or college emails to see everyone's CGPA, and what it could be after dropping subjects."
            />
            <BulkLookupClient />
        </div>
        <ToolGuide tool="bulk" />
        </>
    );
}
