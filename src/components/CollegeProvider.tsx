'use client';

import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { usePathname } from 'next/navigation';
import { collegeOfPath } from '@/lib/rollNo';

export type College = 'nsut' | 'dtu' | 'igdtuw';

export const COLLEGE_LABELS: Record<College, string> = {
  nsut: 'NSUT',
  dtu: 'DTU',
  igdtuw: 'IGDTUW',
};

// Per-college accent palettes. Light accents are dark enough for text and for white labels (4.5:1).
const COLLEGE_THEMES: Record<College, { light: Record<string, string>; dark: Record<string, string> }> = {
  nsut: {
    light: { '--accent': '#0369A1', '--accent-hover': '#075985', '--accent-light': '#E0F2FE', '--accent-light-border': '#BAE6FD' },
    dark:  { '--accent': '#38BDF8', '--accent-hover': '#0EA5E9', '--accent-light': '#082F49', '--accent-light-border': '#0C4A6E' },
  },
  dtu: {
    light: { '--accent': '#4F46E5', '--accent-hover': '#4338CA', '--accent-light': '#EEF2FF', '--accent-light-border': '#C7D2FE' },
    dark:  { '--accent': '#818CF8', '--accent-hover': '#6366F1', '--accent-light': '#1E1B4B', '--accent-light-border': '#312E81' },
  },
  igdtuw: {
    light: { '--accent': '#047857', '--accent-hover': '#065F46', '--accent-light': '#ECFDF5', '--accent-light-border': '#A7F3D0' },
    dark:  { '--accent': '#34D399', '--accent-hover': '#10B981', '--accent-light': '#022C22', '--accent-light-border': '#064E3B' },
  },
};

const BOT_PATTERN = /bot|crawl|spider|slurp|facebookexternalhit|bingpreview|whatsapp|yandex/i;

interface CollegeContextType {
  college: College;
  setCollege: (college: College) => void;
  collegeLabel: string;
  hasChosen: boolean;
}

const CollegeContext = createContext<CollegeContextType | undefined>(undefined);

export function CollegeProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  // A page about one student belongs to that student's college, whatever was chosen before.
  // Worked out while rendering, so the server and search engines get the right one too.
  const pathCollege = collegeOfPath(pathname);
  const [college, setCollegeState] = useState<College>(pathCollege ?? 'nsut');
  const [seenPath, setSeenPath] = useState(pathname);
  if (seenPath !== pathname) {
    setSeenPath(pathname);
    if (pathCollege) setCollegeState(pathCollege);
  }
  const [hasChosen, setHasChosen] = useState(true);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);

    // The page's own student first, then ?college=dtu, then the visitor's last choice.
    const query = new URLSearchParams(window.location.search).get('college') as College | null;
    const named = collegeOfPath(window.location.pathname) ?? (query && ['nsut', 'dtu', 'igdtuw'].includes(query) ? query : null);
    if (named) {
      setCollegeState(named);
      setHasChosen(true);
      localStorage.setItem('college', named);
      return;
    }

    // Bots have no saved choice and shouldn't see the picker.
    if (BOT_PATTERN.test(navigator.userAgent)) return;

    const stored = localStorage.getItem('college') as College | null;
    if (stored && ['nsut', 'dtu', 'igdtuw'].includes(stored)) {
      setCollegeState(stored);
      setHasChosen(true);
    } else {
      setHasChosen(false);
    }
  }, []);

  // Remember the college after moving to another student's page.
  useEffect(() => {
    if (mounted && pathCollege) localStorage.setItem('college', pathCollege);
  }, [mounted, pathCollege, pathname]);

  const setCollege = useCallback((c: College) => {
    setCollegeState(c);
    setHasChosen(true);
    localStorage.setItem('college', c);
    applyCollegeTheme(c);
  }, []);

  // Apply theme on mount and when dark/light mode changes
  useEffect(() => {
    if (!mounted) return;
    applyCollegeTheme(college);

    // Watch for dark/light class changes on <html>
    const observer = new MutationObserver(() => applyCollegeTheme(college));
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    return () => observer.disconnect();
  }, [mounted, college]);

  if (!mounted) {
    return (
      <CollegeContext.Provider value={{ college, setCollege, collegeLabel: COLLEGE_LABELS[college], hasChosen: true }}>
        {children}
      </CollegeContext.Provider>
    );
  }

  return (
    <CollegeContext.Provider value={{ college, setCollege, collegeLabel: COLLEGE_LABELS[college], hasChosen }}>
      {children}
    </CollegeContext.Provider>
  );
}

export function useCollege() {
  const context = useContext(CollegeContext);
  if (context === undefined) {
    throw new Error('useCollege must be used within a CollegeProvider');
  }
  return context;
}

/** Returns the API base URL prefixed with the current college */
export function getApiUrl(college: College): string {
  const base = process.env.NEXT_PUBLIC_API_BASE_URL || 'https://api.resulthubnsut.com/api';
  return `${base}/${college}`;
}

function applyCollegeTheme(college: College) {
  const isDark = document.documentElement.classList.contains('dark');
  const vars = isDark ? COLLEGE_THEMES[college].dark : COLLEGE_THEMES[college].light;
  for (const [key, value] of Object.entries(vars)) {
    document.documentElement.style.setProperty(key, value);
  }
}
