import Link from 'next/link';
import { GuidePage, guideMetadata } from '@/components/content/GuidePage';

export const metadata = guideMetadata('cgpa-calculation');

export default function Page() {
    return (
        <GuidePage slug="cgpa-calculation">
            <p>SGPA measures one semester and CGPA measures all of them together. Both are weighted averages: a 4-credit subject counts twice as much as a 2-credit one, and a heavy semester counts more than a light one.</p>

            <h2>SGPA: one semester</h2>
            <p className="formula">SGPA = sum of (grade points × subject credits) ÷ total credits in the semester</p>
            <p>Suppose you take five subjects in semester 1:</p>
            <div className="table-wrap"><table>
                <thead><tr><th>Subject</th><th>Credits</th><th>Grade</th><th>Points</th><th>Credits × points</th></tr></thead>
                <tbody>
                    <tr><td>Mathematics</td><td>4</td><td>A</td><td>8</td><td>32</td></tr>
                    <tr><td>Physics</td><td>4</td><td>B+</td><td>7</td><td>28</td></tr>
                    <tr><td>Programming</td><td>4</td><td>A+</td><td>9</td><td>36</td></tr>
                    <tr><td>Workshop</td><td>2</td><td>O</td><td>10</td><td>20</td></tr>
                    <tr><td>Electronics</td><td>4</td><td>B</td><td>6</td><td>24</td></tr>
                    <tr><td><strong>Total</strong></td><td><strong>18</strong></td><td></td><td></td><td><strong>140</strong></td></tr>
                </tbody>
            </table></div>
            <p>SGPA = 140 ÷ 18 = <strong>7.78</strong>. The points here use the NSUT and DTU scale. IGDTUW’s is different, as explained in <Link href="/guides/grading-system">the grade points guide</Link>.</p>

            <h2>CGPA: all semesters</h2>
            <p className="formula">CGPA = sum of (SGPA × credits secured that semester) ÷ total credits secured</p>
            <p>Say semester 2 goes better: an SGPA of 8.40 over 20 credits, worth 168 points. Your CGPA is (140 + 168) ÷ (18 + 20) = 308 ÷ 38 = <strong>8.11</strong>.</p>
            <p>Averaging the two SGPAs gives 8.09 instead. The gap is small here because the semesters are nearly the same size. It grows when one semester has far more credits than another.</p>

            <h2>What a failed subject does</h2>
            <p>“Credits secured” means credits you passed. A failed subject therefore affects the two numbers differently:</p>
            <ul>
                <li><strong>In the SGPA</strong>, it counts as 0 points while its credits stay in the total, so the SGPA falls sharply.</li>
                <li><strong>In the CGPA</strong>, its credits are left out of that semester’s weight, so the weak semester counts for a little less.</li>
            </ul>
            <p>If Electronics above had been an F, the SGPA would be 116 ÷ 18 = 6.44 with 14 credits secured. The CGPA after semester 2 would be (6.44 × 14 + 168) ÷ 34 = 7.59.</p>
            <p>We checked this against the NSUT results we hold. Weighting by credits secured matched the published CGPA to within about 0.01, while weighting by registered credits was wrong for roughly one student in eleven. Those are the students with a failed subject on record.</p>

            <h2>Common mistakes</h2>
            <ul>
                <li><strong>Averaging SGPAs.</strong> This is only right if every semester has the same credits.</li>
                <li><strong>Counting zero-credit courses.</strong> Audit-type courses with 0 credits don’t change either number, whatever the grade.</li>
                <li><strong>Mixing up rounding.</strong> 8.105 can be shown as 8.10 or 8.11. ResultHub cuts published values at two decimals rather than rounding up.</li>
            </ul>

            <h2>Try it with your own numbers</h2>
            <p>Use the <Link href="/tools/cgpa-calculator">CGPA calculator</Link> if you have your SGPAs and credits, or open the <Link href="/playground">Playground</Link> to start from your actual results.</p>
        </GuidePage>
    );
}
