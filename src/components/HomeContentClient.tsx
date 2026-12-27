"use client";

import { useState, useCallback, useRef, useEffect } from 'react';
import HomeFilters from '@/components/HomeFilters';
import StudentList from '@/components/StudentList';
import { useCollege, getApiUrl } from '@/components/CollegeProvider';

interface HomeContentProps {
    batches: string[];
    branches: string[];
    currentBatch: string;
    currentBranch: string;
    initialStudents: any[];
    initialTotal: number;
    initialTotalPages: number;
    currentName: string;
}

export default function HomeContent({
    batches: serverBatches,
    branches: serverBranches,
    currentBatch: serverBatch,
    currentBranch: serverBranch,
    initialStudents,
    initialTotal,
    initialTotalPages,
    currentName,
}: HomeContentProps) {
    const { college } = useCollege();

    const [batch, setBatch] = useState(serverBatch);
    const [branch, setBranch] = useState(serverBranch);
    const [students, setStudents] = useState(initialStudents);
    const [total, setTotal] = useState(initialTotal);
    const [totalPages, setTotalPages] = useState(initialTotalPages);
    const [availableBatches, setAvailableBatches] = useState(serverBatches);
    const [availableBranches, setAvailableBranches] = useState(serverBranches);
    const [searchOverride, setSearchOverride] = useState<{
        students: any[];
        total: number;
        totalPages: number;
    } | null>(null);
    const searchQueryRef = useRef('');

    // Load filter options + students for the current college, on mount and on every college
    // switch. The URL decides what to show (links arrive as ?batch=2022 or ?name=…); anything
    // the college doesn't have falls back to its default.
    useEffect(() => {
        let stale = false;
        const base = getApiUrl(college);
        const url = new URLSearchParams(window.location.search);

        (async () => {
            const optionsRes = await fetch(`${base}/filter/options`).catch(() => null);
            const options = optionsRes?.ok ? (await optionsRes.json())?.data : null;
            const years: string[] = options?.years?.length ? options.years : serverBatches;
            const allBranches: string[] = options?.branches?.length ? options.branches : serverBranches;

            const name = url.get('name')?.trim() ?? '';
            const urlBatch = url.get('batch') ?? '';
            const nextBatch = urlBatch === 'All' || years.includes(urlBatch)
                ? urlBatch
                : name ? 'All' : years.includes('2024') ? '2024' : years[0] || 'All';
            const nextBranch = (url.get('branch') ?? '').split(',').filter((b) => allBranches.includes(b)).join(',') || 'All';

            const load = async (query?: string) => {
                const params = new URLSearchParams({ page: '1' });
                if (nextBatch !== 'All') params.append('year', nextBatch);
                if (nextBranch !== 'All') params.append('branch', nextBranch);
                if (query) params.append('query', query);
                const endpoint = nextBatch === 'All' && nextBranch === 'All' && !query ? '/students' : '/filter';
                const res = await fetch(`${base}${endpoint}?${params.toString()}`);
                const json = res.ok ? await res.json() : null;
                return json?.success ? json : null;
            };
            const [list, found] = await Promise.all([load(), name ? load(name) : null]);
            if (stale) return;

            setAvailableBatches(years);
            setAvailableBranches(allBranches);
            setBatch(nextBatch);
            setBranch(nextBranch);
            searchQueryRef.current = name;
            if (list) {
                setStudents(list.data);
                setTotal(list.pagination?.total || list.data.length);
                setTotalPages(list.pagination?.totalPages || 1);
            }
            setSearchOverride(found && {
                students: found.data,
                total: found.pagination?.total || found.data.length,
                totalPages: found.pagination?.totalPages || 1,
            });
        })().catch(e => console.error('Failed to load college data:', e));

        return () => { stale = true; };
    }, [college, serverBatches, serverBranches]);

    const fetchStudents = useCallback(async (b: string, br: string, query?: string) => {
        try {
            const base = getApiUrl(college);
            const params = new URLSearchParams();
            params.append('page', '1');
            if (b && b !== 'All') params.append('year', b);
            if (br && br !== 'All') params.append('branch', br);
            if (query) params.append('query', query);

            const endpoint = (b === 'All' && br === 'All' && !query) ? '/students' : '/filter';
            const res = await fetch(`${base}${endpoint}?${params.toString()}`);
            if (!res.ok) throw new Error('Failed to fetch');

            const json = await res.json();
            if (json.success) {
                if (query) {
                    // Search results go into the override
                    setSearchOverride({
                        students: json.data,
                        total: json.pagination?.total || json.data.length,
                        totalPages: json.pagination?.totalPages || 1,
                    });
                } else {
                    setStudents(json.data);
                    setTotal(json.pagination?.total || json.data.length);
                    setTotalPages(json.pagination?.totalPages || 1);
                    setSearchOverride(null);
                }
            }
        } catch (e) {
            console.error('Failed to fetch students:', e);
        }
    }, [college]);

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
        fetchStudents(b, 'All', query || undefined);
        updateUrl(b, 'All');
    }, [fetchStudents, updateUrl]);

    const handleBranchChange = useCallback((br: string) => {
        setBranch(br);
        const query = searchQueryRef.current;
        fetchStudents(batch, br, query || undefined);
        updateUrl(batch, br);
    }, [batch, fetchStudents, updateUrl]);

    const handleSearchResults = useCallback((results: { students: any[]; total: number; totalPages: number } | null) => {
        setSearchOverride(results);
    }, []);

    const handleSearchQueryChange = useCallback((query: string) => {
        searchQueryRef.current = query;
    }, []);

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-5">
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
                initialStudents={students}
                initialTotal={total}
                initialTotalPages={totalPages}
                batch={batch}
                branch={branch}
                name={currentName}
                searchOverride={searchOverride}
            />
        </div>
    );
}
