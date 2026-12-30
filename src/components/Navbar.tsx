'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ThemeToggle } from './ThemeToggle';
import { useState, useRef, useEffect } from 'react';
import { useCollege, College, COLLEGE_LABELS } from './CollegeProvider';

/**
 * The brand mark links home, so "Home" isn't repeated. From md (768px) the bar shows as many
 * links as fit, in this order, and "More" holds the rest; at 1260px everything fits and "More"
 * goes. Below md everything is in the menu panel. `bar` and `more` switch at the same width,
 * measured with the widest brand mark (IGDTUW); re-measure if a label or its padding changes.
 */
type NavLink = { href: string; label: string; bar?: string; more?: string };
const navLinks: NavLink[] = [
  { href: '/result', label: 'Results' },
  { href: '/profile', label: 'Profile' },
  { href: '/playground', label: 'Playground' },
  { href: '/analytics', label: 'Analytics' },
  { href: '/subjects', label: 'Subjects', bar: 'hidden min-[840px]:block', more: 'min-[840px]:hidden' },
  { href: '/compare', label: 'Compare', bar: 'hidden min-[915px]:block', more: 'min-[915px]:hidden' },
  { href: '/bulk', label: 'Bulk', bar: 'hidden min-[960px]:block', more: 'min-[960px]:hidden' },
  { href: '/battle', label: 'Battle', bar: 'hidden min-[1010px]:block', more: 'min-[1010px]:hidden' },
  { href: '/twin', label: 'Twin', bar: 'hidden min-[1055px]:block', more: 'min-[1055px]:hidden' },
  { href: '/wrapped', label: 'Wrapped', bar: 'hidden min-[1130px]:block', more: 'min-[1130px]:hidden' },
  { href: '/tools/cgpa-calculator', label: 'CGPA Calc', bar: 'hidden min-[1220px]:block', more: 'min-[1220px]:hidden' },
  { href: '/guides', label: 'Guides', bar: 'hidden min-[1260px]:block', more: 'min-[1260px]:hidden' },
  { href: '/about', label: 'About', bar: 'hidden min-[1260px]:block', more: 'min-[1260px]:hidden' },
];
const moreLinks = navLinks.filter(l => l.more);

const isActive = (pathname: string, href: string) =>
  pathname === href || pathname.startsWith(href + '/') || (href === '/profile' && pathname.startsWith('/student/'));
const activeStyle = { color: 'var(--accent)', backgroundColor: 'var(--accent-light)', fontWeight: 600 };

const collegeOptions: { id: College; color: string }[] = [
  { id: 'nsut', color: '#0EA5E9' },
  { id: 'dtu', color: '#6366F1' },
  { id: 'igdtuw', color: '#10B981' },
];

function MoreMenu({ pathname }: { pathname: string }) {
  // Open for a path, like the menu panel: navigating closes it.
  const [openPath, setOpenPath] = useState<string | null>(null);
  const open = openPath === pathname;
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setOpenPath(null); };
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpenPath(null); };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('mousedown', onDown); document.removeEventListener('keydown', onKey); };
  }, [open]);

  return (
    <div ref={ref} className="relative min-[1260px]:hidden">
      <button
        type="button"
        onClick={() => setOpenPath(open ? null : pathname)}
        aria-expanded={open}
        aria-controls="rh-more-menu"
        className="rh-nav-link inline-flex items-center gap-1 cursor-pointer"
      >
        More
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className={`transition-transform ${open ? 'rotate-180' : ''}`} aria-hidden>
          <path d="M6 9l6 6 6-6" />
        </svg>
      </button>
      {open && (
        <div id="rh-more-menu" className="absolute left-0 mt-2 w-48 p-1.5 rounded-xl border shadow-lg grid" style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}>
          {moreLinks.map(l => {
            const active = isActive(pathname, l.href);
            return (
              <Link key={l.href} href={l.href} prefetch={false} aria-current={active ? 'page' : undefined} onClick={() => setOpenPath(null)}
                className={`px-3 py-2 rounded-lg text-sm font-medium hover:bg-[var(--background)] ${l.more}`}
                style={active ? activeStyle : { color: 'var(--text-secondary)' }}>
                {l.label}
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}

function CollegeSwitch() {
  const { college, setCollege } = useCollege();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const current = collegeOptions.find(c => c.id === college)!;

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen(o => !o)}
        aria-label={`College: ${COLLEGE_LABELS[college]}. Change college`}
        aria-haspopup="listbox"
        aria-expanded={open}
        className="flex items-center gap-1 text-xs font-bold px-2 h-9 rounded-lg border cursor-pointer transition-all duration-200"
        style={{
          borderColor: 'var(--accent)',
          backgroundColor: 'var(--accent-light)',
          color: 'var(--accent)',
        }}
      >
        <span
          className="w-2 h-2 rounded-full shrink-0"
          style={{ backgroundColor: current.color }}
        />
        <span className="truncate">{COLLEGE_LABELS[college]}</span>
        <svg
          width="12" height="12" viewBox="0 0 24 24" fill="none"
          stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"
          className={`transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
        >
          <path d="M6 9l6 6 6-6" />
        </svg>
      </button>

      {open && (
        <div
          className="absolute right-0 mt-2 w-44 rounded-xl border overflow-hidden shadow-lg animate-in fade-in slide-in-from-top-2 duration-200"
          style={{
            backgroundColor: 'var(--surface)',
            borderColor: 'var(--border)',
          }}
        >
          {collegeOptions.map(c => {
            const isActive = college === c.id;
            return (
              <button
                key={c.id}
                onClick={() => { setCollege(c.id); setOpen(false); }}
                className="w-full flex items-center gap-2.5 px-3.5 py-2.5 text-left text-sm font-medium transition-colors duration-150"
                style={{
                  backgroundColor: isActive ? 'var(--accent-light)' : undefined,
                  color: isActive ? 'var(--accent)' : 'var(--text-secondary)',
                }}
                onMouseEnter={e => {
                  if (!isActive) e.currentTarget.style.backgroundColor = 'var(--accent-light)';
                }}
                onMouseLeave={e => {
                  if (!isActive) e.currentTarget.style.backgroundColor = '';
                }}
              >
                <span
                  className="w-2.5 h-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: c.color }}
                />
                {COLLEGE_LABELS[c.id]}
                {isActive && (
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="ml-auto" style={{ color: 'var(--accent)' }}>
                    <path d="M20 6L9 17l-5-5" />
                  </svg>
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function Navbar() {
  const pathname = usePathname();
  // The menu is "open for a path": navigating anywhere (incl. browser back) closes it, no effect needed.
  const [menuPath, setMenuPath] = useState<string | null>(null);
  const menuOpen = menuPath === pathname;
  const setMenuOpen = (open: boolean | ((o: boolean) => boolean)) =>
    setMenuPath(typeof open === 'function' ? (open(menuOpen) ? pathname : null) : open ? pathname : null);
  const { college } = useCollege();


  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setMenuPath(null); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [menuOpen]);

  return (
    <header
      className="sticky top-0 z-50 w-full border-b backdrop-blur-md"
      style={{ backgroundColor: 'color-mix(in srgb, var(--surface) 88%, transparent)', borderColor: 'var(--border)' }}
    >
      <div className="max-w-7xl mx-auto px-3 sm:px-6 h-14 flex items-center gap-3">
        {/* Brand mark — doubles as the Home link */}
        <Link
          href="/"
          prefetch={false}
          aria-label={`ResultHub ${COLLEGE_LABELS[college]} home`}
          className="shrink-0 flex items-center text-[15px] sm:text-base leading-none tracking-tight"
          style={{ fontFamily: 'var(--font-bungee), Bungee, sans-serif', color: 'var(--text-primary)' }}
        >
          RESULTHUB<span style={{ color: 'var(--accent)' }}>{COLLEGE_LABELS[college]}</span>
        </Link>

        {/* Inline links (desktop) */}
        <nav aria-label="Main" className="hidden md:flex items-center min-w-0 ml-2">
          {navLinks.map(link => {
            const active = isActive(pathname, link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                prefetch={false}
                aria-current={active ? 'page' : undefined}
                className={`rh-nav-link whitespace-nowrap shrink-0 ${link.bar ?? ''}`}
                style={active ? activeStyle : undefined}
              >
                {link.label}
              </Link>
            );
          })}
          <MoreMenu pathname={pathname} />
        </nav>

        {/* Right: college selector + theme toggle + menu */}
        <div className="flex items-center gap-1.5 ml-auto shrink-0">
          <CollegeSwitch />
          <ThemeToggle />
          <button
            className="md:hidden flex items-center justify-center w-9 h-9 rounded-lg transition-colors"
            onClick={() => setMenuOpen(o => !o)}
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
            aria-controls="rh-nav-panel"
            style={{ color: 'var(--text-secondary)', backgroundColor: menuOpen ? 'var(--background)' : undefined }}
          >
            {menuOpen ? (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            ) : (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <line x1="4" y1="7" x2="20" y2="7" /><line x1="4" y1="12" x2="20" y2="12" /><line x1="4" y1="17" x2="20" y2="17" />
              </svg>
            )}
          </button>
        </div>
      </div>

      {/* Menu panel — every link, below md */}
      {menuOpen && (
        <div
          id="rh-nav-panel"
          className="md:hidden border-t animate-in fade-in slide-in-from-top-1 duration-150"
          style={{ borderColor: 'var(--border)', backgroundColor: 'var(--surface)' }}
        >
          <nav aria-label="Main menu" className="max-w-7xl mx-auto px-3 sm:px-6 py-3 grid grid-cols-2 sm:grid-cols-3 gap-1">
            {navLinks.map(link => {
              const active = isActive(pathname, link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  prefetch={false}
                  aria-current={active ? 'page' : undefined}
                  className={`px-3 py-2.5 rounded-lg text-sm font-medium transition-colors hover:bg-[var(--background)]`}
                  style={active
                    ? { color: 'var(--accent)', backgroundColor: 'var(--accent-light)', fontWeight: 600 }
                    : { color: 'var(--text-secondary)' }}
                  onClick={() => setMenuOpen(false)}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>
        </div>
      )}
    </header>
  );
}
