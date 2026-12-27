"use client";

import { useState, useCallback, useEffect, useRef } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Search, X, Loader2 } from 'lucide-react';
import { saveRollNo } from '@/components/RollNoSaver';
import { useCollege, getApiUrl } from '@/components/CollegeProvider';
import { StudentSearchInput } from '@/components/StudentSearchInput';
import { parseFullRollNo } from '@/lib/rollNo';

interface HomeFiltersProps {
    batches: string[];
    branches: string[];
    currentBatch: string;
    currentBranch: string;
    onSearchResults?: (results: { students: any[]; total: number; totalPages: number } | null) => void;
    onBatchChange?: (batch: string) => void;
    onBranchChange?: (branch: string) => void;
    onSearchQueryChange?: (query: string) => void;
}

export default function HomeFilters({
    batches,
    branches,
    currentBatch,
    currentBranch,
    onSearchResults,
    onBatchChange,
    onBranchChange,
    onSearchQueryChange,
}: HomeFiltersProps) {
    const router = useRouter();
    const searchParams = useSearchParams();
    const { college, collegeLabel } = useCollege();
    const [searchInput, setSearchInput] = useState(searchParams.get('name') || '');
    const [searching, setSearching] = useState(false);
    const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    const activeBranches = currentBranch === 'All' ? [] : currentBranch.split(',');
    const years = [...batches].filter((b) => b !== 'All').sort((a, b) => Number(a) - Number(b));

    const openProfile = useCallback((roll: string) => {
        saveRollNo(roll);
        router.push(`/student/${roll}`);
    }, [router]);

    // Keep the search in the URL, without triggering a server re-render.
    const setUrlName = (name: string) => {
        const params = new URLSearchParams(window.location.search);
        if (name) params.set('name', name);
        else params.delete('name');
        params.set('page', '1');
        window.history.replaceState(null, '', `/result?${params.toString()}`);
    };

    // A full roll number goes straight to the profile. The box is emptied first, so coming
    // back shows the list that was there before it was typed.
    const openTypedRoll = useCallback((roll: string) => {
        setSearchInput('');
        onSearchQueryChange?.('');
        onSearchResults?.(null);
        setUrlName('');
        openProfile(roll);
    }, [openProfile, onSearchQueryChange, onSearchResults]);

    // Debounced search - fires API call when user stops typing
    const debouncedSearch = useCallback((query: string) => {
        if (debounceRef.current) clearTimeout(debounceRef.current);

        const cleaned = query.trim();
        if (!cleaned) {
            onSearchResults?.(null);
            setSearching(false);
            setUrlName('');
            return;
        }

        setSearching(true);
        debounceRef.current = setTimeout(async () => {
            const roll = parseFullRollNo(cleaned);
            if (roll) {
                setSearching(false);
                openTypedRoll(roll);
                return;
            }
            setUrlName(cleaned);

            try {
                const params = new URLSearchParams();
                params.append('query', cleaned);
                if (currentBatch && currentBatch !== 'All') params.append('year', currentBatch);
                if (currentBranch && currentBranch !== 'All') params.append('branch', currentBranch);

                const res = await fetch(`${getApiUrl(college)}/filter?${params.toString()}`);
                if (!res.ok) throw new Error('Search failed');

                const json = await res.json();
                if (json.success) {
                    onSearchResults?.({
                        students: json.data,
                        total: json.pagination?.total || json.data.length,
                        totalPages: json.pagination?.totalPages || 1,
                    });
                }
            } catch (err) {
                console.error('Search error:', err);
            } finally {
                setSearching(false);
            }
        }, 350);
    }, [currentBatch, currentBranch, onSearchResults, openTypedRoll, college]);

    // Clean up timeout on unmount
    useEffect(() => {
        return () => {
            if (debounceRef.current) clearTimeout(debounceRef.current);
        };
    }, []);

    const setQuery = (value: string) => {
        setSearchInput(value);
        onSearchQueryChange?.(value.trim());
        debouncedSearch(value);
    };

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        const roll = parseFullRollNo(searchInput);
        if (!roll) return debouncedSearch(searchInput);
        if (debounceRef.current) clearTimeout(debounceRef.current);
        openTypedRoll(roll);
    };

    const toggleBranch = (b: string) => {
        const next = activeBranches.includes(b) ? activeBranches.filter((x) => x !== b) : [...activeBranches, b];
        onBranchChange?.(next.length > 0 ? next.join(',') : 'All');
    };

    const pill = (label: string, active: boolean, onClick: () => void) => (
        <button key={label} type="button" onClick={onClick} aria-pressed={active} className={`pill-toggle ${active ? 'active' : ''}`}>
            {label}
        </button>
    );

    return (
        <div className="space-y-4">
            <header className="text-center pt-2">
                <h1
                    className="text-3xl sm:text-5xl tracking-tight font-black"
                    style={{ fontFamily: 'var(--font-bungee), Bungee, sans-serif', color: 'var(--text-primary)' }}
                >
                    RESULTHUB<span style={{ color: 'var(--accent)' }}>{collegeLabel}</span>
                </h1>
                <p className="text-sm mt-1.5" style={{ color: 'var(--text-secondary)' }}>
                    Results, Leaderboards &amp; Analytics for NSUT, DTU &amp; IGDTUW students
                </p>
            </header>

            <form onSubmit={handleSearch} role="search" className="search-box relative max-w-md mx-auto px-3">
                <Search size={18} className="shrink-0" style={{ color: 'var(--text-muted)' }} aria-hidden />
                <StudentSearchInput
                    value={searchInput}
                    onValueChange={setQuery}
                    onPick={(s) => openProfile(s.rollNo)}
                    aria-label="Name or roll number"
                    placeholder="Name or roll no"
                    className="flex-1 min-w-0 h-12 px-2.5 bg-transparent text-base"
                    style={{ color: 'var(--text-primary)', caretColor: 'var(--accent)' }}
                />
                {searching ? (
                    <Loader2 className="shrink-0 animate-spin" size={16} style={{ color: 'var(--accent)' }} aria-label="Searching" />
                ) : searchInput && (
                    <button type="button" onClick={() => setQuery('')} aria-label="Clear search" className="p-2 -mr-1 rounded shrink-0 cursor-pointer" style={{ color: 'var(--text-secondary)' }}>
                        <X size={16} />
                    </button>
                )}
            </form>

            {/* Phones scroll each row sideways, so the list starts on the first screen. */}
            <div className="space-y-2.5">
                <div className="flex sm:flex-wrap items-center gap-2 overflow-x-auto -mx-4 px-4 sm:mx-0 sm:px-0 py-0.5" role="group" aria-label="Year">
                    <span className="section-label w-16 shrink-0">Year</span>
                    {pill('All', currentBatch === 'All', () => onBatchChange?.('All'))}
                    {years.map((b) => pill(b, currentBatch === b, () => onBatchChange?.(b)))}
                </div>
                {branches.length > 0 && (
                    <div className="flex sm:flex-wrap items-center gap-2 overflow-x-auto -mx-4 px-4 sm:mx-0 sm:px-0 py-0.5" role="group" aria-label="Branch, pick one or more">
                        <span className="section-label w-16 shrink-0">Branch</span>
                        {pill('All', activeBranches.length === 0, () => onBranchChange?.('All'))}
                        {branches.map((b) => pill(b, activeBranches.includes(b), () => toggleBranch(b)))}
                    </div>
                )}
            </div>
        </div>
    );
}
