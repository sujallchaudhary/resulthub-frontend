import Link from 'next/link';
import { ChevronDown } from 'lucide-react';
import { GUIDES } from '@/lib/guides';
import { TOOL_GUIDES, type ToolId } from '@/lib/toolGuides';

/** "How it works" text and FAQ shown under a tool. */
export function ToolGuide({ tool }: { tool: ToolId }) {
    const { heading, intro, faqs, guides } = TOOL_GUIDES[tool];
    return (
        <section className="border-t mt-6" style={{ borderColor: 'var(--border)' }}>
            <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10">
                <div className="prose-rh">
                    <h2>{heading}</h2>
                    {intro.map((p) => <p key={p}>{p}</p>)}
                </div>

                <h2 className="text-xl font-bold mt-10 mb-3" style={{ color: 'var(--text-primary)' }}>Common questions</h2>
                <div className="space-y-2">
                    {faqs.map((f) => (
                        <details key={f.q} className="card group">
                            <summary className="px-4 py-3 flex items-center justify-between gap-3 cursor-pointer font-medium" style={{ color: 'var(--text-primary)' }}>
                                {f.q}
                                <ChevronDown size={16} className="shrink-0 transition-transform group-open:rotate-180" style={{ color: 'var(--text-muted)' }} aria-hidden />
                            </summary>
                            <p className="px-4 pb-4 text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>{f.a}</p>
                        </details>
                    ))}
                </div>

                <div className="prose-rh mt-8">
                    <h3>Related guides</h3>
                    <ul>
                        {guides.map((slug) => <li key={slug}><Link href={`/guides/${slug}`}>{GUIDES[slug].title}</Link></li>)}
                    </ul>
                </div>
            </div>
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{
                    __html: JSON.stringify({
                        '@context': 'https://schema.org',
                        '@type': 'FAQPage',
                        mainEntity: faqs.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
                    }),
                }}
            />
        </section>
    );
}
