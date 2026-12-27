import Link from 'next/link';
import { GuidePage, guideMetadata } from '@/components/content/GuidePage';

export const metadata = guideMetadata('choosing-subjects');

export default function Page() {
    return (
        <GuidePage slug="choosing-subjects">
            <p>Past results can’t tell you whether you will enjoy a subject. They can tell you how it has been graded, how often people struggled, and whether that changed recently. Here is how to read those numbers without being misled.</p>

            <h2>1. Start with the spread, not the average</h2>
            <p>Two subjects can both average 7.5. In one, nearly everyone gets an A or B+. In the other, half the class gets an O and a quarter gets a C. The average hides that second risk, and the grade distribution shows it.</p>
            <p>If you want a predictable grade, look for a tight spread. If the subject is one of your strengths, a wide spread may suit you.</p>

            <h2>2. Check how many got low grades</h2>
            <p>On ResultHub a low grade means C or below. We flag a subject as a Risky Pick when more than 20% of its students landed there. For someone with an 8.00 CGPA, a C in a 4-credit subject costs about three times as much as a B+.</p>

            <h2>3. Ask who took it</h2>
            <p>An elective chosen mostly by students with a CGPA above 9 will show a high average whatever its difficulty. That doesn’t make it easy for everyone.</p>
            <p>To correct for this, each subject page compares students’ grades with their own CGPA:</p>
            <ul>
                <li><strong>Scoring:</strong> students got at least 0.5 grade points more than their CGPA.</li>
                <li><strong>On par:</strong> within 0.5 either way.</li>
                <li><strong>Tougher than usual:</strong> at least 0.5 below their CGPA.</li>
            </ul>
            <p>The table by CGPA band goes further. Find the row that matches you and see what students at your level typically got.</p>

            <h2>4. Look at recent batches</h2>
            <p>A new teacher, syllabus or exam pattern can change grading from one year to the next. The most recent two batches tell you more than a five-year average. If they disagree with the older ones, trust the newer results.</p>

            <h2>5. Watch the sample size</h2>
            <p>A subject with 12 past students can look brilliant or awful because of two or three people. Below about 30 records, treat the numbers as a hint and ask someone who took it.</p>

            <h2>What results can’t tell you</h2>
            <ul>
                <li>How much work the subject takes each week</li>
                <li>Whether the skills help with the internships or research you want</li>
                <li>Whether it is needed for a later course, a minor or honours</li>
                <li>Who will teach it next semester</li>
            </ul>
            <p>A useful order is to list the subjects that fit your plans, use the results to rule out the ones you’re not prepared for, then talk to a senior about what is left.</p>

            <h2>Look up a subject</h2>
            <p>Open <Link href="/subjects">subject analytics</Link> and enter a code, or find a student with a similar record a year ahead using <Link href="/twin">academic twin</Link> and see which electives they took.</p>
        </GuidePage>
    );
}
