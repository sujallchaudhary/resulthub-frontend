import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { SubjectAnalyticsClient } from '@/components/SubjectAnalyticsClient';
import { findSubject } from '@/lib/lookup';
import { pageSeo } from '@/lib/seo';

type Props = { params: Promise<{ code: string }> };

const toCode = (raw: string) => decodeURIComponent(raw).trim().toUpperCase();

// None at build time: each page is made on its first visit, then cached.
export const generateStaticParams = () => [];

// No loading.tsx here or above: it would send a 200 before we know whether the subject exists.
export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const code = toCode((await params).code);
    const result = await findSubject(code);
    if (result.status === 'missing') notFound();
    if (result.status === 'error') return { title: `${code} Grades & Pass Rate` };

    const { total_students, avg_marks, pass_percentage } = result.data;
    return pageSeo({
        title: `${code} Grades, Pass Rate & Difficulty`,
        description: `${code} at ${result.college.toUpperCase()}: average ${avg_marks.toFixed(2)} grade points and a ${pass_percentage.toFixed(1)}% pass rate from ${total_students} results, with the grade spread by batch.`,
        path: `/subjects/${encodeURIComponent(code)}`,
    });
}

export default async function SubjectAnalyticsPage({ params }: Props) {
    const code = toCode((await params).code);
    const result = await findSubject(code);
    if (result.status === 'missing') notFound();
    const initial = result.status === 'found' ? { data: result.data, college: result.college } : undefined;
    return <SubjectAnalyticsClient key={code} initialCode={code} initial={initial} />;
}
