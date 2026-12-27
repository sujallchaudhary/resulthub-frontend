import type { Metadata } from 'next';
import { SITE_URL } from './site';

const IMAGE = { url: '/og-image.png', width: 1603, height: 871, alt: 'ResultHub: NSUT, DTU and IGDTUW results' };

interface PageSeo {
    /** Keep under about 48 characters: the layout adds " | ResultHub". */
    title: string;
    /** Keep under about 155 characters. */
    description: string;
    path: string;
    /** Use the title as it is, without the site name after it. */
    absoluteTitle?: boolean;
    type?: 'website' | 'article' | 'profile';
}

/** Title, description, canonical and share data for an indexable page, all naming the same URL. */
export function pageSeo({ title, description, path, absoluteTitle = false, type = 'website' }: PageSeo): Metadata {
    const url = `${SITE_URL}${path}`;
    return {
        title: absoluteTitle ? { absolute: title } : title,
        description,
        alternates: { canonical: url },
        openGraph: { type, url, title, description, siteName: 'ResultHub', locale: 'en_IN', images: [IMAGE] },
        twitter: { card: 'summary_large_image', title, description, images: [IMAGE.url] },
    };
}

/** For per-student tool pages: useful to share, but not separate pages to rank. */
export function unlistedSeo(title: string, description: string): Metadata {
    return {
        title,
        description,
        robots: { index: false, follow: true },
        openGraph: { title, description, siteName: 'ResultHub', images: [IMAGE] },
        twitter: { card: 'summary_large_image', title, description, images: [IMAGE.url] },
    };
}
