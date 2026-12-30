import type { Metadata } from 'next';
import { unlistedSeo } from '@/lib/seo';
import { PlaygroundClient } from '@/components/playground/PlaygroundClient';

type Props = { params: Promise<{ rollNo: string[] }> };

// DTU roll numbers contain slashes (2K22/EE/138), hence the catch-all segment.
const toRollNo = (parts: string[]) => decodeURIComponent(parts.join('/')).toUpperCase();

// None at build time: each page is made on its first visit, then cached.
export const generateStaticParams = () => [];

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    return unlistedSeo(`${toRollNo((await params).rollNo)} CGPA Playground`, 'Try subject drops and grade changes and see the new CGPA.');
}

export default async function StudentPlaygroundPage({ params }: Props) {
    return <PlaygroundClient rollNo={toRollNo((await params).rollNo)} />;
}
