"use client";

import { useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { X } from 'lucide-react';
import { saveRollNo } from '@/components/RollNoSaver';
import { StudentSearchInput } from '@/components/StudentSearchInput';

export function CompareSearchForm() {
    const router = useRouter();
    const searchParams = useSearchParams();

    // Read current rolls from URL
    const currentRolls = searchParams.get('rolls');
    const [rolls, setRolls] = useState<string[]>(currentRolls ? currentRolls.split(',') : []);
    const [input, setInput] = useState('');
    const [error, setError] = useState('');

    const handleAdd = (e: React.FormEvent) => {
        e.preventDefault();
        addRoll(input);
    };

    const addRoll = (value: string) => {
        setError('');

        const cleaned = value.trim().toUpperCase();

        if (!cleaned) return;

        if (!/\d/.test(cleaned)) {
            setError('Pick a student from the list, or enter a full roll number.');
            return;
        }

        if (rolls.includes(cleaned)) {
            setError('Roll number already added.');
            return;
        }

        const newRolls = [...rolls, cleaned];
        setRolls(newRolls);
        setInput('');
        saveRollNo(cleaned);

        updateUrl(newRolls);
    };

    const removeRoll = (rollToRemove: string) => {
        const newRolls = rolls.filter(r => r !== rollToRemove);
        setRolls(newRolls);
        updateUrl(newRolls);
    };

    const updateUrl = (newRolls: string[]) => {
        const params = new URLSearchParams(searchParams.toString());
        if (newRolls.length > 0) {
            params.set('rolls', newRolls.join(','));
        } else {
            params.delete('rolls');
        }
        router.push(`/compare?${params.toString()}`);
    };

    return (
        <div className="card p-4 sm:p-5">
            <form onSubmit={handleAdd} className="relative flex gap-2 max-w-xl">
                <StudentSearchInput
                    aria-label="Name or roll number to add"
                    placeholder="Add by name or roll number"
                    className="input flex-1 min-w-0"
                    value={input}
                    onValueChange={setInput}
                    onPick={(s) => addRoll(s.rollNo)}
                />
                <button type="submit" className="btn-accent">Add</button>
            </form>

            {error && (
                <p role="alert" className="text-sm mt-2" style={{ color: 'var(--danger)' }}>{error}</p>
            )}

            {rolls.length > 0 && (
                <div className="flex flex-wrap gap-2 items-center mt-4">
                    <span className="text-sm mr-2" style={{ color: 'var(--text-muted)' }}>Comparing ({rolls.length}):</span>
                    {rolls.map(roll => (
                        <div 
                            key={roll} 
                            className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium"
                            style={{ backgroundColor: 'var(--accent-light)', border: '1px solid var(--accent-light-border)' }}
                        >
                            <span className="font-mono" style={{ color: 'var(--accent)' }}>{roll}</span>
                            <button
                                onClick={() => removeRoll(roll)}
                                aria-label={`Remove ${roll}`}
                                className="transition-colors p-0.5 rounded-full"
                                style={{ color: 'var(--text-muted)' }}
                            >
                                <X className="w-3.5 h-3.5" />
                            </button>
                        </div>
                    ))}
                    {rolls.length > 1 && (
                        <button
                            onClick={() => { setRolls([]); updateUrl([]); }}
                            className="text-xs ml-2 underline underline-offset-2 transition-colors"
                            style={{ color: 'var(--text-muted)' }}
                        >
                            Clear All
                        </button>
                    )}
                </div>
            )}
        </div>
    );
}
