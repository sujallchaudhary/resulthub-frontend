import Link from 'next/link';
import { GuidePage, guideMetadata } from '@/components/content/GuidePage';

export const metadata = guideMetadata('grading-system');

const ROWS: [number, string, string, string][] = [
    [10, 'O', 'O', 'A+'],
    [9, 'A+', 'A+', 'A'],
    [8, 'A', 'A', 'B+'],
    [7, 'B+', 'B+', 'B'],
    [6, 'B', 'B', 'C+'],
    [5, 'C', 'C', 'C'],
    [4, 'D', 'P', 'D'],
    [0, 'F, FD', 'F', 'F'],
];

export default function Page() {
    return (
        <GuidePage slug="grading-system">
            <p>NSUT, DTU and IGDTUW all grade on a 10-point scale, but the letters don’t line up. The table shows the points each grade carries in the results we index.</p>
            <div className="table-wrap"><table>
                <thead><tr><th>Grade points</th><th>NSUT</th><th>DTU</th><th>IGDTUW</th></tr></thead>
                <tbody>{ROWS.map(([points, ...grades]) => <tr key={points}><td><strong>{points}</strong></td>{grades.map((g, i) => <td key={i}>{g}</td>)}</tr>)}</tbody>
            </table></div>

            <h2>The A+ trap</h2>
            <p>IGDTUW has no O grade. Its top grade is A+, worth 10 points. At NSUT and DTU, A+ is the second-best grade and worth 9. Every grade from there down to C+ is shifted in the same way: an IGDTUW B+ carries the same 8 points as an NSUT A.</p>
            <p>So compare grade points, not letters, when you look at students from different universities.</p>

            <h2>The lowest passing grade</h2>
            <p>A pass at the bottom of the scale is worth 4 points. NSUT and IGDTUW call it D and DTU calls it P. You earn the credits, but it still pulls down any CGPA above 4.</p>
            <p>An F carries 0 points and earns no credits until it is cleared. NSUT results also contain FD, which likewise counts as 0.</p>

            <h2>Grades that are not results</h2>
            <p>Sometimes a result shows a code such as RL, or no grade at all. That usually means the result hasn’t been declared. ResultHub leaves these out of every calculation instead of treating them as zero.</p>

            <h2>Do marks map to fixed grades?</h2>
            <p>Not in a way we can confirm. Cut-offs may depend on the course, the year and how the class performed, and the results we index give the grade rather than your raw marks. Your course handout or teacher is the right source.</p>
            <p>What we can show is how grades were actually given. Look up a code in <Link href="/subjects">subject analytics</Link> to see its spread of grades across past batches.</p>

            <h2>Converting CGPA to a percentage</h2>
            <p>You will find two formulas online: multiply by 10, or multiply by 9.5. For a CGPA of 8.00 they give 80% and 76%, which is enough to matter on an application form.</p>
            <p>We don’t offer a converter, because we couldn’t confirm an official rule for all three universities. Ask your examination branch, use the formula printed on your marksheet or transcript if there is one, and state which formula you used.</p>
        </GuidePage>
    );
}
