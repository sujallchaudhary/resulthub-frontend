import { unstable_cache } from 'next/cache';

const minute = unstable_cache(async () => 0, ['cache-briefly'], { revalidate: 60 });

/**
 * Shortens the current page's cache life from a day to a minute. Call it when the page is
 * being rendered without its data, so an API outage isn't kept at the edge until tomorrow.
 */
export async function cacheBriefly(): Promise<void> {
    await minute();
}
