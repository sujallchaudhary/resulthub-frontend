import Link from 'next/link';
import { GuidePage, guideMetadata } from '@/components/content/GuidePage';

export const metadata = guideMetadata('raise-your-cgpa');

const DEGREE = 160, NOW = 7.5;
const TARGETS = [7.75, 8, 8.25, 8.5, 9];
const STAGES = [40, 80, 120];

/** Average SGPA needed over the remaining credits to finish on `target`. */
const needed = (target: number, done: number) => (target * DEGREE - NOW * done) / (DEGREE - done);

export default function Page() {
    return (
        <GuidePage slug="raise-your-cgpa">
            <p>“Can I still get to 8.5?” has an exact answer. It depends on your CGPA now, the credits behind it, and the credits you have left.</p>

            <h2>The formula</h2>
            <p className="formula">SGPA needed = (target × total credits − current CGPA × credits done) ÷ credits left</p>
            <p>For example, with a CGPA of 7.50 after 80 credits, 80 credits left, and a target of 8.00: (8 × 160 − 7.5 × 80) ÷ 80 = <strong>8.50</strong>. You need to average 8.50 from here on, not 8.00, because the earlier semesters keep pulling the average down.</p>

            <h2>What is still reachable from 7.50</h2>
            <p>This table assumes a degree of {DEGREE} credits, or about 40 a year. Yours may differ.</p>
            <div className="table-wrap"><table>
                <thead><tr><th>Final CGPA</th>{STAGES.map((s) => <th key={s}>After {s} credits</th>)}</tr></thead>
                <tbody>
                    {TARGETS.map((t) => (
                        <tr key={t}>
                            <td><strong>{t.toFixed(2)}</strong></td>
                            {STAGES.map((s) => { const n = needed(t, s); return <td key={s}>{n > 10 ? 'Not possible' : n.toFixed(2)}</td>; })}
                        </tr>
                    ))}
                </tbody>
            </table></div>
            <p>Moving from 7.50 to 8.00 takes an average of 8.17 if you start after 1st year, and 9.50 if you wait until the end of 3rd. The same goal becomes much harder with each year that passes.</p>

            <h2>What makes the most difference</h2>
            <ul>
                <li><strong>High-credit subjects.</strong> Going from B+ to A in a 4-credit subject adds as much as going from B+ to A+ in a 2-credit one.</li>
                <li><strong>Clearing failed subjects.</strong> An F contributes 0 points, so replacing it with even an average grade is often the biggest single gain available.</li>
                <li><strong>Choosing electives with care.</strong> Past results show where students like you tended to do well. See <Link href="/guides/choosing-subjects">how to read them</Link>.</li>
                <li><strong>A subject drop, if you are allowed one.</strong> It usually adds about 0.05 to 0.15. See <Link href="/guides/subject-drops">how the gain is worked out</Link>.</li>
            </ul>

            <h2>Set a target you can hit</h2>
            <p>Compare the SGPA you need with the best one you have had. If you need 8.80 and have reached 8.90 before, the target is demanding but realistic. If your best is 8.10, choose a nearer target for the next two semesters and work it out again afterwards.</p>
            <p>The goal planner in the <Link href="/playground">Playground</Link> makes this comparison using your actual results.</p>
        </GuidePage>
    );
}
