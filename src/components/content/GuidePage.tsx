import type { ReactNode } from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { GUIDES, GUIDE_SLUGS, type GuideSlug } from '@/lib/guides';
import { pageSeo } from '@/lib/seo';
import { SITE_URL } from '@/lib/site';
import { ContentPage } from './ContentPage';

export function guideMetadata(slug: GuideSlug): Metadata {
    const guide = GUIDES[slug];
    return pageSeo({
        title: 'seoTitle' in guide ? guide.seoTitle : guide.title,
        description: guide.description,
        path: `/guides/${slug}`,
        type: 'article',
    });
}

export function GuidePage({ slug, children }: { slug: GuideSlug; children: ReactNode }) {
    const { title, description } = GUIDES[slug];
    return (
        <>
            <ContentPage title={title} description={description}>
                {children}
                <h2>More guides</h2>
                <ul>
                    {GUIDE_SLUGS.filter((s) => s !== slug).map((s) => (
                        <li key={s}><Link href={`/guides/${s}`}>{GUIDES[s].title}</Link></li>
                    ))}
                </ul>
            </ContentPage>
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{
                    __html: JSON.stringify({
                        '@context': 'https://schema.org',
                        '@type': 'Article',
                        headline: title,
                        description,
                        url: `${SITE_URL}/guides/${slug}`,
                        author: { '@type': 'Organization', name: 'ResultHubNSUT', url: `${SITE_URL}/about` },
                    }),
                }}
            />
        </>
    );
}
