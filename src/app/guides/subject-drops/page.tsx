import Link from 'next/link';
import { GuidePage, guideMetadata } from '@/components/content/GuidePage';

export const metadata = guideMetadata('subject-drops');

export default function Page() {
    return (
        <GuidePage slug="subject-drops">
            <p>Dropping a subject removes its credits and its grade points from your CGPA. If the grade was below your CGPA, the average goes up. How far depends on three things: how low the grade was, how many credits it carried, and how many credits you have in total.</p>

            <h2>The formula</h2>
            <p className="formula">Gain = (CGPA − grade points of the subject) × its credits ÷ credits left after the drop</p>
            <p>Take a CGPA of 8.00 over 80 credits, and drop a 4-credit B worth 6 points. The gain is (8 − 6) × 4 ÷ 76 = 0.11, so the new CGPA is 8.11.</p>

            <h2>Typical gains from an 8.00 CGPA</h2>
            <div className="table-wrap"><table>
                <thead><tr><th>Subject dropped</th><th>At 80 credits</th><th>At 160 credits</th></tr></thead>
                <tbody>
                    <tr><td>4 credits, B (6 points)</td><td>+0.11</td><td>+0.05</td></tr>
                    <tr><td>4 credits, C (5 points)</td><td>+0.16</td><td>+0.08</td></tr>
                    <tr><td>2 credits, C (5 points)</td><td>+0.08</td><td>+0.04</td></tr>
                    <tr><td>4 credits, A (8 points)</td><td>0.00</td><td>0.00</td></tr>
                </tbody>
            </table></div>

            <h2>The lowest grade isn’t always the one to drop</h2>
            <p>Compare a 2-credit C with a 4-credit B at 80 credits. The C is the worse grade, but the B gains more: 0.11 against 0.08. Credits matter as much as the grade.</p>
            <p>Two other cases surprise people:</p>
            <ul>
                <li><strong>Zero-credit courses.</strong> Dropping one changes nothing, however poor the grade.</li>
                <li><strong>Grades above your CGPA.</strong> With a 7.20 CGPA, dropping an A lowers it.</li>
            </ul>

            <h2>Dropping two subjects</h2>
            <p>The two gains don’t simply add up, because the second drop is measured against a higher CGPA and fewer credits. In practice the total is close to the sum. From 8.00 over 80 credits, dropping a 4-credit C and a 4-credit B gives 596 ÷ 72 = 8.28, against 8.27 if you add the separate gains.</p>

            <h2>Before you rely on it</h2>
            <p>Whether you may drop a subject, how many, and when are decided by your university, not by this formula. Core subjects are often treated differently from electives. Ask your department these questions first:</p>
            <ul>
                <li>Will I still meet the credits needed for my degree?</li>
                <li>Does the subject stay on my transcript, even if it no longer counts?</li>
                <li>Is it a requirement for something I plan to take later, or for a minor or honours?</li>
                <li>What is the last date to apply?</li>
            </ul>

            <h2>See your own numbers</h2>
            <p>The <Link href="/playground">Playground</Link> tries every subject on your record and shows the best one or two to drop. <Link href="/bulk">Bulk lookup</Link> does the same for a whole class list.</p>
        </GuidePage>
    );
}
