import type { Metadata } from 'next';
import TwinClient from '@/components/TwinClient';
import { unlistedSeo } from '@/lib/seo';

interface TwinRollNoPageProps {
    params: Promise<{ rollNo: string[] }>;
}

// None at build time: each page is made on its first visit, then cached.
export const generateStaticParams = () => [];

export async function generateMetadata({ params }: TwinRollNoPageProps): Promise<Metadata> {
    const rollNo = decodeURIComponent((await params).rollNo.join('/')).toUpperCase();
    return unlistedSeo(`Academic Twins of ${rollNo}`, `Students whose grades and SGPA pattern are closest to ${rollNo}.`);
}

export default async function TwinRollNoPage({ params }: TwinRollNoPageProps) {
    const { rollNo } = await params;
    const rollNoStr = rollNo.join('/');
    return <TwinClient initialRollNo={rollNoStr} autoLoad />;
}
