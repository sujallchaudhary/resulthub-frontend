"use client";

import { useRouter } from 'next/navigation';
import { RollNoPrompt } from '@/components/RollNoPrompt';

export function CompareGate() {
    const router = useRouter();

    return (
        <RollNoPrompt
            title="Compare students"
            description="Start with one roll number, then add up to nine more."
            buttonLabel="Compare"
            onSubmit={(rollNo) => router.push(`/compare?rolls=${rollNo}`)}
        />
    );
}
