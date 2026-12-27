import Link from 'next/link';
import { pageSeo } from '@/lib/seo';
import { ArrowRight, FlaskConical, Trophy, UserRound } from 'lucide-react';
import { HeroSearch } from '@/components/HeroSearch';
import { GUIDES, GUIDE_SLUGS } from '@/lib/guides';

export const metadata = pageSeo({
    title: 'Result Hub: NSUT & DTU Results, Ranks & CGPA Tools',
    description: 'Check NSUT, DTU and IGDTUW results by name or roll number. See SGPA, grades and ranks, compare students, and plan your CGPA. Free and built by students.',
    path: '/',
    absoluteTitle: true,
});

const primary = [
  { href: '/result', icon: Trophy, title: 'Results & leaderboards', desc: 'Every student ranked by CGPA. Filter by batch and branch.' },
  { href: '/profile', icon: UserRound, title: 'Your profile', desc: 'Grades, SGPA trend and your rank in the branch and university.' },
  { href: '/playground', icon: FlaskConical, title: 'CGPA playground', desc: 'See your CGPA after dropping subjects or changing grades, and plan a target.' },
];

const toolGroups = [
  {
    title: 'Before you choose a subject',
    tools: [
      { href: '/subjects', title: 'Subject difficulty', desc: 'Real grade spreads and fail rates for each subject' },
      { href: '/analytics', title: 'Analytics', desc: 'CGPA trends and toppers for each branch' },
    ],
  },
  {
    title: 'With your friends',
    tools: [
      { href: '/compare', title: 'Compare students', desc: 'Up to 10 records side by side' },
      { href: '/bulk', title: 'Bulk lookup', desc: 'Paste a class list, get every CGPA' },
      { href: '/battle', title: 'Battle', desc: 'Branch against branch, batch against batch' },
    ],
  },
  {
    title: 'About you',
    tools: [
      { href: '/wrapped', title: 'Semester Wrapped', desc: 'A shareable recap of your semester' },
      { href: '/twin', title: 'Academic twin', desc: 'The student whose record is most like yours' },
      { href: '/tools/cgpa-calculator', title: 'CGPA calculator', desc: 'Work it out from SGPAs and credits' },
    ],
  },
];

const colleges = [
  { name: 'NSUT', full: 'Netaji Subhas University of Technology', color: '#0EA5E9' },
  { name: 'DTU', full: 'Delhi Technological University', color: '#6366F1' },
  { name: 'IGDTUW', full: 'Indira Gandhi Delhi Technical University for Women', color: '#10B981' },
];

const faqs = [
  {
    q: 'What is ResultHubNSUT?',
    a: 'ResultHubNSUT is a free, student-built platform to check NSUT, DTU and IGDTUW results. It provides SGPA leaderboards, analytics, semester wrapped, subject difficulty maps, and tools like a CGPA calculator - all in one place.',
  },
  {
    q: 'How do I check my NSUT or DTU or IGDTUW results on ResultHubNSUT?',
    a: 'Head to the Results page and search your name or roll number. You\'ll see your full result with SGPA, grades, and rank. You can also compare with classmates or view analytics for your batch.',
  },
  {
    q: 'Is ResultHubNSUT free to use?',
    a: 'Yes! ResultHubNSUT is completely free. It\'s built by NSUT students for students of NSUT, DTU, and IGDTUW.',
  },
  {
    q: 'What colleges does ResultHubNSUT support?',
    a: 'ResultHubNSUT currently supports NSUT (Netaji Subhas University of Technology), DTU (Delhi Technological University), and IGDTUW (Indira Gandhi Delhi Technical University for Women).',
  },
  {
    q: 'What is Result Hub DTU?',
    a: 'Result Hub DTU is the DTU section of Result Hub — check any Delhi Technological University student\'s result, SGPA, and batch rank, plus DTU leaderboards, branch-wise analytics, subject difficulty maps, and a CGPA calculator. It\'s free for all DTU students.',
  },
  {
    q: 'What is Semester Wrapped on ResultHubNSUT?',
    a: 'Semester Wrapped is a personalized visual recap of your academic semester - showing your SGPA, rank, top subjects, and a shareable card you can post on social media.',
  },
];

export default function LandingPage() {
  return (
    <>
      <section className="max-w-5xl mx-auto px-4 sm:px-6 pt-12 sm:pt-20 pb-10 text-center">
        <h1
          className="text-4xl sm:text-5xl md:text-7xl font-black tracking-tight leading-[1.08]"
          style={{ fontFamily: 'var(--font-bungee), Bungee, sans-serif', color: 'var(--text-primary)' }}
        >
          RESULTHUB<span style={{ color: 'var(--accent)' }}>NSUT</span>
        </h1>
        <p className="mt-4 mb-7 text-base sm:text-lg max-w-xl mx-auto leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
          Results, ranks and CGPA planning for NSUT, DTU and IGDTUW. Free, and built by students.
        </p>
        <HeroSearch />
        <ul className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm" style={{ color: 'var(--text-secondary)' }}>
          {colleges.map((c) => (
            <li key={c.name} className="flex items-center gap-2" title={c.full}>
              <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: c.color }} aria-hidden />
              <strong style={{ color: 'var(--text-primary)' }}>{c.name}</strong>
            </li>
          ))}
          <li>50k+ results</li>
          <li>10k+ students</li>
        </ul>
      </section>

      <section aria-label="Start here" className="max-w-6xl mx-auto px-4 sm:px-6 grid grid-cols-1 md:grid-cols-3 gap-4">
        {primary.map(({ href, icon: Icon, title, desc }) => (
          <Link key={href} href={href} className="card-hover p-5 sm:p-6 flex flex-col group">
            <Icon size={24} style={{ color: 'var(--accent)' }} aria-hidden />
            <h2 className="font-bold text-lg mt-4" style={{ color: 'var(--text-primary)' }}>{title}</h2>
            <p className="text-sm leading-relaxed mt-1 flex-1" style={{ color: 'var(--text-secondary)' }}>{desc}</p>
            <span className="inline-flex items-center gap-1.5 text-sm font-semibold mt-4" style={{ color: 'var(--accent)' }}>
              Open <ArrowRight size={15} className="group-hover:translate-x-0.5 transition-transform" />
            </span>
          </Link>
        ))}
      </section>

      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-14">
        <h2 className="text-xl sm:text-2xl font-bold mb-6" style={{ color: 'var(--text-primary)' }}>More tools</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-x-8 gap-y-8">
          {toolGroups.map((group) => (
            <div key={group.title}>
              <h3 className="text-sm font-semibold pb-2 border-b" style={{ color: 'var(--text-secondary)', borderColor: 'var(--border-strong)' }}>{group.title}</h3>
              <ul>
                {group.tools.map((t) => (
                  <li key={t.href} className="border-b" style={{ borderColor: 'var(--border)' }}>
                    <Link href={t.href} className="block py-3 group">
                      <span className="block font-semibold group-hover:underline" style={{ color: 'var(--text-primary)' }}>{t.title}</span>
                      <span className="block text-sm mt-0.5" style={{ color: 'var(--text-secondary)' }}>{t.desc}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <section className="max-w-3xl mx-auto px-4 sm:px-6 pb-14">
        <h2 className="text-xl sm:text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>Why students use ResultHubNSUT</h2>
        <div className="mt-3 space-y-3 leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
          <p>
            Checking a semester result shouldn&apos;t mean refreshing a slow university portal. ResultHubNSUT indexes over
            50,000 results from Netaji Subhas University of Technology, Delhi Technological University and Indira Gandhi
            Delhi Technical University for Women, so any SGPA, grade or rank is one search away.
          </p>
          <p>
            At DTU? Start at{' '}
            <Link href="/dtu" className="font-semibold underline underline-offset-2" style={{ color: 'var(--accent)' }}>Result Hub DTU</Link>.
          </p>
        </div>
      </section>

      <section className="max-w-3xl mx-auto px-4 sm:px-6 pb-14">
        <h2 className="text-xl sm:text-2xl font-bold mb-2" style={{ color: 'var(--text-primary)' }}>Guides</h2>
        <ul>
          {GUIDE_SLUGS.map((slug) => (
            <li key={slug} className="border-b" style={{ borderColor: 'var(--border)' }}>
              <Link href={`/guides/${slug}`} className="block py-3 font-medium hover:underline" style={{ color: 'var(--text-primary)' }}>{GUIDES[slug].title}</Link>
            </li>
          ))}
        </ul>
      </section>

      {/* ━━ FAQ ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */}
      <section className="max-w-3xl mx-auto px-4 sm:px-6 pb-16">
        <h2 className="text-xl sm:text-2xl font-bold mb-4" style={{ color: 'var(--text-primary)' }}>
          Frequently Asked Questions
        </h2>
        <div className="space-y-3">
          {faqs.map((faq, i) => (
            <details key={i} className="card group">
              <summary
                className="cursor-pointer p-4 font-medium text-sm flex items-center justify-between"
                style={{ color: 'var(--text-primary)' }}
              >
                {faq.q}
                <svg
                  width="16" height="16" viewBox="0 0 24 24" fill="none"
                  stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
                  className="shrink-0 ml-2 transition-transform duration-300 group-open:rotate-180"
                  style={{ color: 'var(--text-muted)' }}
                >
                  <path d="M6 9l6 6 6-6" />
                </svg>
              </summary>
              <div className="px-4 pb-4 text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                {faq.a}
              </div>
            </details>
          ))}
        </div>

        {/* FAQ JSON-LD for rich snippets */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              '@context': 'https://schema.org',
              '@type': 'FAQPage',
              mainEntity: faqs.map((faq) => ({
                '@type': 'Question',
                name: faq.q,
                acceptedAnswer: { '@type': 'Answer', text: faq.a },
              })),
            }),
          }}
        />
      </section>

      {/* ━━ Structured data ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'WebSite',
            name: 'Result Hub',
            alternateName: ['ResultHub', 'Result Hub DTU', 'Result Hub NSUT', 'Result Hub Delhi', 'ResultHubNSUT', 'ResultHubDTU', 'ResultHubDelhi', 'resulthubnust', 'resulthubdelhi', 'resulthubdtu'],
            url: 'https://www.resulthubnsut.com',
          }),
        }}
      />
    </>
  );
}
