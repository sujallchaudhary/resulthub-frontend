/**
 * Remembers the results page while the visitor is on another page, so going back shows the
 * same list at the same scroll position without loading it again. Kept in memory only: a
 * reload, or opening Results from the menu, starts fresh.
 */
export interface ResultsPage {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    students: any[];
    total: number;
    totalPages: number;
}

export interface ResultsSnapshot {
    /** Matches the tag on the browser history entry this was shown in. */
    id: string;
    url: string;
    college: string;
    batch: string;
    branch: string;
    batches: string[];
    branches: string[];
    /** Every row loaded so far, and the last page it includes. */
    list: ResultsPage;
    page: number;
    search: ResultsPage | null;
    query: string;
    scrollY: number;
}

let snapshot: ResultsSnapshot | null = null;
/** Set by a "Back to results" link that has to open the saved list as a new page. */
let reopening = false;

export function saveResults(next: ResultsSnapshot | null) {
    snapshot = next;
    reopening = false;
}

/** Tags the current history entry, so a later step back to it can be recognised. */
export function tagResultsEntry(id: string) {
    if (window.history.state?.rhResults === id) return;
    window.history.replaceState({ ...window.history.state, rhResults: id }, '');
}

/** The saved page, only when this visit steps back to the entry it was shown in. */
export function resultsToRestore(): ResultsSnapshot | null {
    if (!snapshot) return null;
    const sameUrl = snapshot.url === window.location.pathname + window.location.search;
    return sameUrl && (reopening || window.history.state?.rhResults === snapshot.id) ? snapshot : null;
}

export const newResultsId = () => `${Date.now()}`;

type HistoryEntries = { currentEntry: { index: number } | null; entries(): { url: string | null }[] };

/**
 * For "Back to results" links. Steps back if results is the previous page; otherwise returns
 * the URL to open (the last list viewed, if any).
 */
export function backToResults(): string | null {
    const nav = (window as unknown as { navigation?: HistoryEntries }).navigation;
    const previous = nav?.currentEntry && nav.entries()[nav.currentEntry.index - 1]?.url;
    if (previous && new URL(previous).pathname === '/result') {
        window.history.back();
        return null;
    }
    if (!snapshot) return '/result';
    reopening = true;
    return snapshot.url;
}
