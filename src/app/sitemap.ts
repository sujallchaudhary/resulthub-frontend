import type { MetadataRoute } from 'next';
import { GUIDE_SLUGS } from '@/lib/guides';
import { SITE_URL } from '@/lib/site';

export const revalidate = 86400;

const API = process.env.NEXT_PUBLIC_API_BASE_URL || 'https://api.resulthubnsut.com/api';
/** The most URLs one sitemap file may hold. Past this, split it with generateSitemaps(). */
const MAX_URLS = 50000;
/** Skips codes the OCR garbled, such as "VL\NH0311". */
const CLEAN_CODE = /^[A-Z]{2,8}-?\d{2,4}[A-Z]?$/;

const PAGES = [
    '/', '/result', '/dtu', '/playground', '/analytics', '/subjects', '/compare', '/battle', '/bulk', '/wrapped', '/twin',
    '/tools/cgpa-calculator', '/guides', ...GUIDE_SLUGS.map((slug) => `/guides/${slug}`), '/about', '/contact', '/privacy', '/terms',
];

async function getData(path: string) {
    try {
        const res = await fetch(`${API}${path}`, { next: { revalidate }, signal: AbortSignal.timeout(30000) });
        return res.ok ? (await res.json())?.data ?? null : null;
    } catch {
        return null;
    }
}

async function collegePaths(college: string): Promise<{ subjects: string[]; students: string[] }> {
    const listing = await getData(`/${college}/sitemap`);
    // Before the API has /sitemap, list every subject code and no students.
    const subjects: string[] = listing?.subjects ?? (await getData(`/${college}/subjects/codes`)) ?? [];
    const codes = new Set(subjects.map((c) => c.toUpperCase()).filter((c) => CLEAN_CODE.test(c)));
    return {
        subjects: [...codes].map((c) => `/subjects/${c}`),
        students: ((listing?.students ?? []) as string[]).map((roll) => `/student/${encodeURI(roll)}`),
    };
}

// No lastModified: we don't know when each record last changed, and a made-up date teaches
// search engines to ignore it.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
    const colleges = await Promise.all(['nsut', 'dtu', 'igdtuw'].map(collegePaths));
    return [...PAGES, ...colleges.flatMap((c) => c.subjects), ...colleges.flatMap((c) => c.students)]
        .slice(0, MAX_URLS)
        .map((path) => ({ url: `${SITE_URL}${path === '/' ? '' : path}` }));
}
