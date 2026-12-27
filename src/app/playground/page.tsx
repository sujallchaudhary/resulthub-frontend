import type { Metadata } from 'next';
import { PlaygroundEntry } from '@/components/playground/PlaygroundEntry';

export const metadata: Metadata = {
    title: 'CGPA Playground — Subject Drop & Grade Simulator',
    description:
        'See how dropping one or two subjects or changing a grade moves your CGPA. A free what-if simulator for NSUT, DTU & IGDTUW students on Result Hub, with a goal planner for upcoming semesters.',
    alternates: { canonical: 'https://www.resulthubnsut.com/playground' },
};

export default function PlaygroundPage() {
    return <PlaygroundEntry />;
}
