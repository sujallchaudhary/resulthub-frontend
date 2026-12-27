import type { Metadata } from 'next';
import { PlaygroundClient } from '@/components/playground/PlaygroundClient';

type Props = { params: Promise<{ rollNo: string[] }> };

// DTU roll numbers contain slashes (2K22/EE/138), hence the catch-all segment.
const toRollNo = (parts: string[]) => decodeURIComponent(parts.join('/')).toUpperCase();

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    return {
        title: `${toRollNo((await params).rollNo)} — CGPA Playground`,
        robots: { index: false, follow: true },
        alternates: { canonical: 'https://www.resulthubnsut.com/playground' },
    };
}

export default async function StudentPlaygroundPage({ params }: Props) {
    return <PlaygroundClient rollNo={toRollNo((await params).rollNo)} />;
}
