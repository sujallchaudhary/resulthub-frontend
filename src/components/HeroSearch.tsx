"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Search } from 'lucide-react';
import { parseFullRollNo } from '@/lib/rollNo';

/** Home page search: a full roll number opens the profile, anything else searches names. */
export function HeroSearch() {
    const router = useRouter();
    const [text, setText] = useState('');

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        const query = text.trim();
        if (!query) return;
        const roll = parseFullRollNo(query);
        router.push(roll ? `/student/${roll}` : `/result?batch=All&name=${encodeURIComponent(query)}`);
    };

    return (
        <form onSubmit={submit} role="search" className="search-box max-w-xl mx-auto p-1.5 gap-2">
            <Search size={18} className="ml-2.5 shrink-0" style={{ color: 'var(--text-muted)' }} aria-hidden />
            <input
                type="search"
                value={text}
                onChange={(e) => setText(e.target.value)}
                aria-label="Name or roll number"
                placeholder="Name or roll number"
                autoComplete="off"
                className="flex-1 min-w-0 h-11 bg-transparent text-base"
                style={{ color: 'var(--text-primary)' }}
            />
            <button type="submit" className="btn-accent shrink-0" style={{ height: 44 }}>Find result</button>
        </form>
    );
}
