"use client";

import { useEffect, useId, useRef, useState, type InputHTMLAttributes, type Ref } from 'react';
import { useCollege, getApiUrl } from '@/components/CollegeProvider';

export interface StudentSuggestion {
    rollNo: string;
    name: string;
    branch_code: string;
    year_of_study: string;
}

const MAX_SUGGESTIONS = 6;
const MIN_CHARS = 2;
const DELAY_MS = 200;

type Props = Omit<InputHTMLAttributes<HTMLInputElement>, 'value' | 'onChange'> & {
    value: string;
    onValueChange: (value: string) => void;
    onPick: (student: StudentSuggestion) => void;
    inputRef?: Ref<HTMLInputElement>;
};

/**
 * Text input that suggests students of the current college by name or roll number.
 * The list lines up with the nearest `relative` ancestor, so the caller sets its width.
 */
export function StudentSearchInput({ value, onValueChange, onPick, inputRef, ...input }: Props) {
    const { college } = useCollege();
    const listId = useId();
    const [found, setFound] = useState<{ college: string; items: StudentSuggestion[] }>({ college, items: [] });
    const [open, setOpen] = useState(false);
    const [active, setActive] = useState(-1);
    const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
    const request = useRef<AbortController | null>(null);

    const cancel = () => {
        if (timer.current) clearTimeout(timer.current);
        request.current?.abort();
    };
    useEffect(() => cancel, []);

    const items = found.college === college ? found.items : [];
    const showing = open && items.length > 0;

    // Runs on typing only, so a pre-filled roll number doesn't open the list.
    const suggest = (text: string) => {
        cancel();
        setActive(-1);
        const query = text.trim();
        if (query.length < MIN_CHARS) {
            setFound({ college, items: [] });
            return;
        }
        timer.current = setTimeout(async () => {
            const controller = new AbortController();
            request.current = controller;
            try {
                const params = new URLSearchParams({ query });
                const res = await fetch(`${getApiUrl(college)}/filter?${params}`, { signal: controller.signal });
                const json = res.ok ? await res.json() : null;
                if (controller.signal.aborted) return;
                setFound({ college, items: (json?.data ?? []).slice(0, MAX_SUGGESTIONS) });
            } catch {
                // Suggestions are a convenience: the form still works without them.
                if (!controller.signal.aborted) setFound({ college, items: [] });
            }
        }, DELAY_MS);
    };

    const close = () => {
        cancel();
        setOpen(false);
        setActive(-1);
    };

    const pick = (student: StudentSuggestion) => {
        close();
        setFound({ college, items: [] });
        onPick(student);
    };

    const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter') {
            if (showing && items[active]) {
                e.preventDefault();
                pick(items[active]);
            } else {
                close();
            }
        } else if (showing && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
            e.preventDefault();
            const step = e.key === 'ArrowDown' ? 1 : -1;
            setActive((i) => (i < 0 && step < 0 ? items.length - 1 : (i + step + items.length) % items.length));
        } else if (showing && e.key === 'Escape') {
            e.preventDefault();
            close();
        }
    };

    return (
        <>
            <input
                {...input}
                ref={inputRef}
                type="text"
                value={value}
                autoComplete="off"
                spellCheck={false}
                role="combobox"
                aria-autocomplete="list"
                aria-expanded={showing}
                aria-controls={listId}
                aria-activedescendant={showing && active >= 0 ? `${listId}-${active}` : undefined}
                onChange={(e) => { onValueChange(e.target.value); setOpen(true); suggest(e.target.value); }}
                onFocus={() => setOpen(true)}
                onBlur={close}
                onKeyDown={onKeyDown}
            />
            <ul
                id={listId}
                role="listbox"
                aria-label="Matching students"
                hidden={!showing}
                className="absolute left-0 right-0 top-full mt-1.5 z-40 p-1.5 rounded-xl border shadow-lg text-left"
                style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border-strong)' }}
            >
                {items.map((s, i) => (
                    <li
                        key={s.rollNo}
                        id={`${listId}-${i}`}
                        role="option"
                        aria-selected={i === active}
                        // Keeps focus in the input, so blur doesn't close the list before the click.
                        onMouseDown={(e) => e.preventDefault()}
                        onMouseEnter={() => setActive(i)}
                        onClick={() => pick(s)}
                        className="px-3 py-2 rounded-lg cursor-pointer"
                        style={{ backgroundColor: i === active ? 'var(--accent-light)' : undefined }}
                    >
                        <span className="block text-sm font-medium truncate" style={{ color: 'var(--text-primary)' }}>{s.name}</span>
                        <span className="block text-xs mt-0.5" style={{ color: 'var(--text-secondary)' }}>
                            <span className="mono">{s.rollNo}</span> · {s.branch_code} · {s.year_of_study}
                        </span>
                    </li>
                ))}
            </ul>
        </>
    );
}
