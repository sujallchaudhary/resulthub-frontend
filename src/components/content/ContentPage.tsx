import type { ReactNode } from 'react';
import { PageHeader } from '@/components/PageHeader';

/** A page that is mostly text: policies, contact and guides. */
export function ContentPage({ title, description, children }: { title: string; description?: ReactNode; children: ReactNode }) {
    return (
        <article className="max-w-3xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
            <PageHeader title={title} description={description} />
            <div className="prose-rh mt-8">{children}</div>
        </article>
    );
}
