"use client";

import { useRouter } from 'next/navigation';
import { RollNoPrompt } from '@/components/RollNoPrompt';

export function PlaygroundEntry() {
    const router = useRouter();
    return (
        <RollNoPrompt
            title="CGPA Playground"
            description="Drop subjects, change grades and plan a target CGPA. Enter a roll number to start; nothing you change is saved."
            buttonLabel="Open"
            onSubmit={(rollNo) => router.push(`/playground/${rollNo}`)}
        />
    );
}
