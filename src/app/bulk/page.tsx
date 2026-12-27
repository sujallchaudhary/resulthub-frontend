import type { Metadata } from 'next';
import { BulkLookupClient } from '@/components/BulkLookupClient';
import { PageHeader } from '@/components/PageHeader';

export const metadata: Metadata = {
    title: 'Bulk Lookup — Paste a List of Names or Roll Numbers',
    description:
        'Paste any list of NSUT, DTU or IGDTUW students — names, roll numbers, or college emails — and Result Hub finds every profile, CGPA and rank in one go.',
    alternates: { canonical: 'https://www.resulthubnsut.com/bulk' },
};

export default function BulkLookupPage() {
    return (
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 space-y-5">
            <PageHeader
                title="Bulk lookup"
                description="Paste names, roll numbers or college emails to see everyone's CGPA, and what it could be after dropping subjects."
            />
            <BulkLookupClient />
        </div>
    );
}
