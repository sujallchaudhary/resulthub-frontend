import { pageSeo } from '@/lib/seo';
import Link from 'next/link';
import { PageHeader } from '@/components/PageHeader';
import { GUIDES, GUIDE_SLUGS } from '@/lib/guides';

export const metadata = pageSeo({
    title: 'Guides: CGPA, Grades and Subject Choices',
    description: 'Plain-language guides for NSUT, DTU and IGDTUW students: how CGPA is calculated, what grades are worth, and how to choose subjects.',
    path: '/guides',
});

export default function GuidesPage() {
    return (
        <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-8">
            <PageHeader title="Guides" description="How grades and CGPA work at NSUT, DTU and IGDTUW, with worked examples and figures from real results." />
            <ul className="space-y-3">
                {GUIDE_SLUGS.map((slug) => (
                    <li key={slug}>
                        <Link href={`/guides/${slug}`} className="card-hover block p-4 sm:p-5">
                            <h2 className="font-bold" style={{ color: 'var(--text-primary)' }}>{GUIDES[slug].title}</h2>
                            <p className="text-sm leading-relaxed mt-1" style={{ color: 'var(--text-secondary)' }}>{GUIDES[slug].description}</p>
                        </Link>
                    </li>
                ))}
            </ul>
        </div>
    );
}
