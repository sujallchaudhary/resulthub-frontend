import type { Metadata } from 'next';
import Link from 'next/link';
import { HeroSearch } from '@/components/HeroSearch';
import { PageHeader } from '@/components/PageHeader';

export const metadata: Metadata = { title: 'Page not found' };

export default function NotFound() {
    return (
        <div className="max-w-2xl mx-auto px-4 sm:px-6 py-16 sm:py-24 space-y-6 text-center">
            <PageHeader center title="We couldn’t find that" description="Check the roll number, subject code or link. The result may also not be on the site yet." />
            <HeroSearch />
            <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                Or look up a <Link href="/subjects" className="underline underline-offset-2" style={{ color: 'var(--accent)' }}>subject</Link>, or go to the{' '}
                <Link href="/" className="underline underline-offset-2" style={{ color: 'var(--accent)' }}>home page</Link>.
            </p>
        </div>
    );
}
