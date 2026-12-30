import { cache } from 'react';
import { collegeOfRoll, type CollegeId } from './rollNo';
import { cacheBriefly } from './cacheBriefly';
import type { Student, SubjectAnalytics } from './data';

// Server-side lookups for pages whose URL doesn't name the college.

const API = process.env.NEXT_PUBLIC_API_BASE_URL || 'https://api.resulthubnsut.com/api';
const COLLEGES: CollegeId[] = ['nsut', 'dtu', 'igdtuw'];

/** `missing` = the API says there is no such record; `error` = we couldn't find out. */
export type Lookup<T> = { status: 'found'; data: T; college: CollegeId } | { status: 'missing' } | { status: 'error' };

async function lookup<T>(colleges: CollegeId[], path: string): Promise<Lookup<T>> {
    const results = await Promise.all(colleges.map(async (college): Promise<Lookup<T>> => {
        try {
            const res = await fetch(`${API}/${college}${path}`, { next: { revalidate: 86400 }, signal: AbortSignal.timeout(8000) });
            if (res.status === 404) return { status: 'missing' };
            const data = res.ok ? (await res.json())?.data : null;
            return data ? { status: 'found', data, college } : { status: 'error' };
        } catch {
            return { status: 'error' };
        }
    }));
    const found = results.find((r) => r.status === 'found');
    if (found) return found;
    // The record may be added, or the API back up, long before tomorrow.
    await cacheBriefly();
    return results.find((r) => r.status === 'error') ?? { status: 'missing' };
}

export const findStudent = cache((rollNo: string) => {
    const college = collegeOfRoll(rollNo);
    const path = rollNo.split('/').map(encodeURIComponent).join('/');
    return lookup<Student>(college ? [college] : COLLEGES, `/students/${path}`);
});

/** Subject codes don't repeat between colleges, so the first match is the only one. */
export const findSubject = cache((code: string) =>
    lookup<SubjectAnalytics>(COLLEGES, `/subjects/${encodeURIComponent(code)}/analytics`));
