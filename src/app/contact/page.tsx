import { pageSeo } from '@/lib/seo';
import Link from 'next/link';
import { ContentPage } from '@/components/content/ContentPage';
import { CONTACT_EMAIL, MAKERS } from '@/lib/site';

export const metadata = pageSeo({
    title: 'Contact Us',
    description: 'Contact the students behind ResultHub to correct or remove a result, report a problem, or suggest a feature.',
    path: '/contact',
});

export default function ContactPage() {
    return (
        <ContentPage title="Contact us" description="Reach the students who build and run ResultHub.">
            {CONTACT_EMAIL && <p>Email us at <a href={`mailto:${CONTACT_EMAIL}`}><strong>{CONTACT_EMAIL}</strong></a>. You can also reach either of us directly:</p>}
            <ul>
                {MAKERS.map((m) => (
                    <li key={m.name}>
                        <strong>{m.name}</strong>: {m.topics}.{' '}
                        <a href={m.linkedin} target="_blank" rel="noopener noreferrer" aria-label={`${m.name} on LinkedIn`}>LinkedIn</a>
                        {' · '}
                        <a href={m.website} target="_blank" rel="noopener noreferrer" aria-label={`${m.name}’s website`}>Website</a>
                    </li>
                ))}
            </ul>

            <h2>Correct a result</h2>
            <p>Please check your official marksheet first. If ours is different, send us:</p>
            <ul>
                <li>your roll number and college</li>
                <li>the semester and subject code</li>
                <li>what we show, and what your marksheet says</li>
            </ul>

            <h2>Remove your record</h2>
            <p>Send your roll number and college, and say that you want the record removed. We’ll ask you to confirm it is yours, for example by writing from your college email address. Please don’t send ID cards or passwords.</p>

            <h2>Report a problem or suggest something</h2>
            <p>Tell us which page you were on, what you expected and what happened. A screenshot and the name of your browser help a lot.</p>

            <h2>What we can’t help with</h2>
            <p>We are not part of NSUT, DTU or IGDTUW. We can’t change official results, issue marksheets or answer questions about re-evaluation. Your university’s examination branch handles those.</p>

            <p>Before you write, the <Link href="/guides">guides</Link> may already answer questions about CGPA and grades. How we handle information is explained in the <Link href="/privacy">Privacy Policy</Link>.</p>
        </ContentPage>
    );
}
