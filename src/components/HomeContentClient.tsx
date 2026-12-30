"use client";

import { Suspense, useState, useCallback, useRef, useEffect, useLayoutEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import HomeFilters from '@/components/HomeFilters';
import StudentList from '@/components/StudentList';
import { useCollege, getApiUrl } from '@/components/CollegeProvider';
import { studentsPath } from '@/lib/data';
import { newResultsId, resultsToRestore, saveResults, tagResultsEntry, type ResultsPage } from '@/lib/resultsMemory';

async function fetchPage(base: string, batch: string, branch: string, query?: string): Promise<ResultsPage | null> {
    const res = await fetch(`${base}${studentsPath({ year: batch, branch, query })}`);
    const json = res.ok ? await res.json() : null;
    if (!json?.success) return null;
    return {
        students: json.data,
        total: json.pagination?.total || json.data.length,
        totalPages: json.pagination?.totalPages || 1,
    };
}

/** Its own component inside <Suspense>: useSearchParams would otherwise keep the list out of the static HTML. */
function OnUrlChange({ run }: { run: () => void }) {
    const searchParams = useSearchParams();
    useEffect(run, [searchParams, run]);
    return null;
}

interface HomeContentProps {
    batches: string[];
    branches: string[];
    currentBatch: string;
    currentBranch: string;
    initialStudents: any[];
    initialTotal: number;
    initialTotalPages: number;
}

export default function HomeContent({
    batches: serverBatches,
    branches: serverBranches,
    currentBatch: serverBatch,
    currentBranch: serverBranch,
    initialStudents,
    initialTotal,
    initialTotalPages,
}: HomeContentProps) {
    const { college } = useCollege();

    // Set when this is a step back from another page: show what was there, load nothing.
    const [restored] = useState(resultsToRestore);
    const [entryId] = useState(() => restored?.id ?? newResultsId());

    const [batch, setBatch] = useState(restored?.batch ?? serverBatch);
    const [branch, setBranch] = useState(restored?.branch ?? serverBranch);
    const [list, setList] = useState<ResultsPage & { page: number }>(() => restored
        ? { ...restored.list, page: restored.page }
        : { students: initialStudents, total: initialTotal, totalPages: initialTotalPages, page: 1 });
    const [availableBatches, setAvailableBatches] = useState(restored?.batches ?? serverBatches);
    const [availableBranches, setAvailableBranches] = useState(restored?.branches ?? serverBranches);
    const [searchOverride, setSearchOverride] = useState<ResultsPage | null>(restored?.search ?? null);
    const searchQueryRef = useRef(restored?.query ?? '');
    const loadedCollegeRef = useRef(restored?.college ?? null);
    const requestRef = useRef(0);
    // What's on screen doesn't match the filters yet, so it isn't worth remembering.
    const pendingRef = useRef(false);

    const load = useCallback(async (b: string, br: string, query: string) => {
        const id = ++requestRef.current;
        pendingRef.current = true;
        try {
            const base = getApiUrl(college);
            const [all, found] = await Promise.all([fetchPage(base, b, br), query ? fetchPage(base, b, br, query) : null]);
            if (id !== requestRef.current) return;
            if (all) setList({ ...all, page: 1 });
            setSearchOverride(found);
            pendingRef.current = !all;
        } catch (e) {
            console.error('Failed to fetch students:', e);
        }
    }, [college]);

    // Load filter options + students for the current college, on mount and on every college
    // switch. The URL decides what to show (links arrive as ?batch=2022 or ?name=…); anything
    // the college doesn't have falls back to its default.
    useEffect(() => {
        if (loadedCollegeRef.current === college) return;
        loadedCollegeRef.current = null;
        pendingRef.current = true;
        let stale = false;
        const url = new URLSearchParams(window.location.search);

        (async () => {
            const optionsRes = await fetch(`${getApiUrl(college)}/filter/options`).catch(() => null);
            const options = optionsRes?.ok ? (await optionsRes.json())?.data : null;
            if (stale) return;
            const years: string[] = options?.years?.length ? options.years : serverBatches;
            const allBranches: string[] = options?.branches?.length ? options.branches : serverBranches;

            const name = url.get('name')?.trim() ?? '';
            const urlBatch = url.get('batch') ?? '';
            const nextBatch = urlBatch === 'All' || years.includes(urlBatch)
                ? urlBatch
                : name ? 'All' : years.includes('2024') ? '2024' : years[0] || 'All';
            const nextBranch = (url.get('branch') ?? '').split(',').filter((b) => allBranches.includes(b)).join(',') || 'All';

            searchQueryRef.current = name;
            await load(nextBatch, nextBranch, name);
            if (stale) return;
            setAvailableBatches(years);
            setAvailableBranches(allBranches);
            setBatch(nextBatch);
            setBranch(nextBranch);
        })().catch(e => console.error('Failed to load college data:', e));

        return () => { stale = true; };
    }, [college, serverBatches, serverBranches, load]);

    // Remember the page when leaving it. Scroll is tracked as it happens: by the time this
    // unmounts, the next page may already have changed it.
    const urlRef = useRef('');
    const rememberUrl = useCallback(() => {
        if (window.location.pathname !== '/result') return;
        urlRef.current = window.location.pathname + window.location.search;
        tagResultsEntry(entryId); // changing the URL drops the tag
    }, [entryId]);
    const scrollRef = useRef(restored?.scrollY ?? 0);
    const loadedRef = useRef({ students: list.students, page: list.page });
    const latestRef = useRef({ college, batch, branch, availableBatches, availableBranches, list, searchOverride });
    useEffect(() => {
        latestRef.current = { college, batch, branch, availableBatches, availableBranches, list, searchOverride };
    });
    const handleLoaded = useCallback((students: ResultsPage['students'], page: number) => {
        loadedRef.current = { students, page };
    }, []);

    useLayoutEffect(() => {
        if (restored) window.scrollTo({ top: restored.scrollY, behavior: 'instant' });
        const onScroll = () => {
            if (window.location.pathname === '/result') scrollRef.current = window.scrollY;
        };
        window.addEventListener('scroll', onScroll, { passive: true });
        return () => {
            window.removeEventListener('scroll', onScroll);
            const now = latestRef.current;
            saveResults(pendingRef.current ? null : {
                id: entryId,
                url: urlRef.current,
                college: now.college,
                batch: now.batch,
                branch: now.branch,
                batches: now.availableBatches,
                branches: now.availableBranches,
                list: { ...now.list, students: loadedRef.current.students },
                page: loadedRef.current.page,
                search: now.searchOverride,
                query: searchQueryRef.current,
                scrollY: scrollRef.current,
            });
        };
    }, [restored, entryId]);

    const updateUrl = useCallback((b: string, br: string) => {
        const params = new URLSearchParams();
        params.set('batch', b);
        params.set('branch', br);
        params.set('page', '1');
        if (searchQueryRef.current) params.set('name', searchQueryRef.current);
        window.history.replaceState(null, '', `/result?${params.toString()}`);
    }, []);

    const handleBatchChange = useCallback((b: string) => {
        setBatch(b);
        setBranch('All');
        const query = searchQueryRef.current;
        load(b, 'All', query);
        updateUrl(b, 'All');
    }, [load, updateUrl]);

    const handleBranchChange = useCallback((br: string) => {
        setBranch(br);
        const query = searchQueryRef.current;
        load(batch, br, query);
        updateUrl(batch, br);
    }, [batch, load, updateUrl]);

    const handleSearchResults = useCallback((results: ResultsPage | null) => {
        setSearchOverride(results);
        pendingRef.current = false;
    }, []);

    const handleSearchQueryChange = useCallback((query: string) => {
        searchQueryRef.current = query;
        pendingRef.current = query !== '';
    }, []);

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-5">
            <Suspense fallback={null}><OnUrlChange run={rememberUrl} /></Suspense>
            <HomeFilters
                batches={availableBatches}
                branches={availableBranches}
                currentBatch={batch}
                currentBranch={branch}
                onSearchResults={handleSearchResults}
                onBatchChange={handleBatchChange}
                onBranchChange={handleBranchChange}
                onSearchQueryChange={handleSearchQueryChange}
            />
            <StudentList
                initialStudents={list.students}
                initialTotal={list.total}
                initialTotalPages={list.totalPages}
                initialPage={list.page}
                onLoaded={handleLoaded}
                batch={batch}
                branch={branch}
                searchOverride={searchOverride}
            />
        </div>
    );
}
