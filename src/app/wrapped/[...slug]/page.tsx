import type { Metadata } from 'next';
import { WrappedClient } from '@/components/WrappedClient';
import { unlistedSeo } from '@/lib/seo';

interface Props {
    params: Promise<{ slug: string[] }>;
}

// None at build time: each page is made on its first visit, then cached.
export const generateStaticParams = () => [];

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { slug } = await params;
    const rollNo = decodeURIComponent(slug.slice(0, -1).join('/')).toUpperCase();
    return unlistedSeo(`Semester ${slug[slug.length - 1]} Wrapped for ${rollNo}`, 'A semester in numbers: SGPA, best and toughest subjects, and batch standing.');
}

export default async function WrappedSharePage({ params }: Props) {
    const { slug } = await params;
    // Last segment is semester, everything before is the roll number (may contain slashes)
    const semester = slug[slug.length - 1];
    const rollNo = slug.slice(0, -1).join('/');
    return <WrappedClient initialRollNo={rollNo} initialSemester={Number(semester)} />;
}
