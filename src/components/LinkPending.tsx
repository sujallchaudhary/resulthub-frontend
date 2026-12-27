"use client";

import { useLinkStatus } from 'next/link';
import { Loader2 } from 'lucide-react';

/** Spinner for inside a <Link>, shown while the page it opens is loading. */
export function LinkPending() {
    const { pending } = useLinkStatus();
    return pending ? <Loader2 size={13} className="inline-block animate-spin ml-1.5 align-[-2px]" style={{ color: 'var(--accent)' }} aria-label="Opening" /> : null;
}
