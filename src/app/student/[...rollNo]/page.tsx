import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import StudentProfileClient from '@/components/StudentProfileClient';
import { findStudent } from '@/lib/lookup';
import { pageSeo } from '@/lib/seo';
import { formatGrade } from '@/lib/utils';

type Props = { params: Promise<{ rollNo: string[] }> };

// DTU roll numbers contain slashes (2K22/EE/138), hence the catch-all segment.
const toRollNo = (parts: string[]) => decodeURIComponent(parts.join('/')).toUpperCase();

// None at build time: each page is made on its first visit, then cached.
export const generateStaticParams = () => [];

// No loading.tsx here or above: it would send a 200 before we know whether the student exists.
export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const rollNo = toRollNo((await params).rollNo);
    const result = await findStudent(rollNo);
    if (result.status === 'missing') notFound();
    if (result.status === 'error') return { title: `${rollNo} Result, SGPA & Rank` };

    const s = result.data;
    return pageSeo({
        title: `${s.name} (${s.rollNo}) Result, SGPA & Rank`,
        description: `${s.name}, ${result.college.toUpperCase()} ${s.branch_code}, ${s.year_of_study} batch: CGPA ${formatGrade(s.cgpa, 2)}, SGPA for each semester, subject grades and ranks.`,
        path: `/student/${s.rollNo}`,
        type: 'profile',
    });
}

export default async function StudentProfile({ params }: Props) {
    const rollNo = toRollNo((await params).rollNo);
    const result = await findStudent(rollNo);
    if (result.status === 'missing') notFound();
    // If the API didn't answer, the page tries again from the browser.
    const initial = result.status === 'found' ? { student: result.data, college: result.college } : undefined;
    return <StudentProfileClient key={rollNo} rollNo={rollNo} initial={initial} />;
}
