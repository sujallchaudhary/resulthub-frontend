import type { GuideSlug } from './guides';

interface ToolGuideContent {
    heading: string;
    intro: string[];
    faqs: { q: string; a: string }[];
    guides: GuideSlug[];
}

// Thresholds and weights quoted here come from the API (subjectController, twinsController,
// statsController). Update the text if those change.
const content = {
    calculator: {
        heading: 'How this calculator works',
        intro: [
            'Your CGPA is the average of your SGPAs, weighted by credits. The calculator multiplies each SGPA by that semester’s credits, adds the results, and divides by the total credits.',
            'For example, an SGPA of 7.50 over 20 credits and 8.50 over 25 credits gives (7.50 × 20 + 8.50 × 25) ÷ 45 = 8.05. A plain average would say 8.00, because it ignores that the second semester carried more credits.',
            'Use the credits you secured (passed) in each semester, not the credits you registered for. They differ only if you failed a subject.',
        ],
        faqs: [
            { q: 'Where do I find my credits for each semester?', a: 'They are printed on your semester result. If your result is on ResultHub, your profile page also lists credits secured and registered for every semester.' },
            { q: 'Why is my answer slightly different from my marksheet?', a: 'SGPAs are printed to two decimals, so a CGPA worked out from them can differ in the last digit. Larger gaps usually mean the wrong credits were entered, or a failed subject was later cleared.' },
            { q: 'Can I use it for other universities?', a: 'Yes, if your university uses a 10-point scale and weights CGPA by credits. Check your own ordinance first, because some universities weight years differently.' },
            { q: 'Is anything I type saved?', a: 'No. The calculation runs in your browser and the numbers are gone when you close the page.' },
        ],
        guides: ['cgpa-calculation', 'raise-your-cgpa', 'grading-system'],
    },
    playground: {
        heading: 'How the Playground works',
        intro: [
            'The Playground loads a student’s real results and recalculates the CGPA as you change them. You can drop subjects, change a grade, correct a subject’s credits, or set a target CGPA and see the SGPA it needs.',
            'It always starts from the published CGPA and applies only the difference your changes make. That way, a small error in one subject’s credits cannot shift the starting point.',
            'The drop suggestion tries every subject (or every pair, for two drops) and picks the one that raises the CGPA most. That is often a low grade in a high-credit subject rather than the lowest grade overall.',
        ],
        faqs: [
            { q: 'How many subjects can I drop?', a: 'The page starts at one drop for 1st to 3rd year students and two for 4th year, and you can switch between them. Whether you may drop a particular subject is decided by your university’s rules, so check with your department before relying on it.' },
            { q: 'What does “est.” next to credits mean?', a: 'We don’t have official credits for that subject, so we estimated them from the subject code. Change the number if you know the right one and the result updates.' },
            { q: 'Does it change my actual result?', a: 'No. Nothing you do here is saved or sent to your university. It is only a what-if calculation.' },
            { q: 'Why does a drop help less in 4th year?', a: 'By then one subject is a smaller share of your total credits. Removing a 4-credit B from an 8.00 CGPA adds about 0.11 at 80 credits, but only 0.05 at 160.' },
        ],
        guides: ['subject-drops', 'raise-your-cgpa', 'cgpa-calculation'],
    },
    subjects: {
        heading: 'What subject analytics shows',
        intro: [
            'Enter a subject code to see how past students did in it: the average and median grade points, the spread of grades, the pass rate, and how results changed from batch to batch.',
            'A subject is labelled Easy when the average is 8 grade points or more, Medium from 6 to 8, and Hard below 6. “Low grades” means C or below.',
            'We also compare each student’s grade with their own CGPA. An elective taken mostly by strong students looks easy on averages alone, and this comparison corrects for that.',
        ],
        faqs: [
            { q: 'What do Safe, Moderate and Risky Pick mean?', a: 'Risky means more than 20% of students scored C or below. Safe means the average is at least 8, fewer than 10% got low grades, and students did not score well below their own CGPA. Everything else is Moderate.' },
            { q: 'Where do I find a subject code?', a: 'On your marksheet, your registration form, or any student profile on this site. Start typing and matching codes appear.' },
            { q: 'Can I trust the numbers for a small elective?', a: 'Treat them with care. A subject with 15 past students can swing a lot from one strong or weak group. The number of records is shown at the top of each subject page.' },
        ],
        guides: ['choosing-subjects', 'grading-system'],
    },
    analytics: {
        heading: 'Reading the analytics',
        intro: [
            'These charts cover every result we hold for the selected batch. They show how CGPAs are spread, how branches compare, which grades are most common, and how many students in each branch have a CGPA of 8.5 or more.',
            'Averages include students with failed or incomplete semesters, which pulls them down. The median, shown in the department table, is usually the better guide to a typical student.',
        ],
        faqs: [
            { q: 'Why does one branch have a higher average than another?', a: 'Branches differ in admission cut-offs, subjects, size and how strictly courses are graded. A higher average does not by itself mean better teaching or an easier branch.' },
            { q: 'Why is the lowest CGPA sometimes 0?', a: 'That usually means a student has no cleared credits on record yet, or has left the programme. It is rarely a completed degree.' },
            { q: 'How do I see another university?', a: 'Use the college switch at the top of the page to move between NSUT, DTU and IGDTUW.' },
        ],
        guides: ['cgpa-statistics', 'choosing-subjects'],
    },
    compare: {
        heading: 'Comparing students fairly',
        intro: [
            'Add up to ten students to see their CGPA, ranks, percentile and SGPA for each semester side by side. It is most useful for spotting patterns, such as whether a hard semester was hard for everyone.',
            'Compare students from the same branch and batch where you can. Different branches take different subjects, and a student in 2nd year has far fewer credits behind their CGPA than one in 4th year.',
        ],
        faqs: [
            { q: 'Can I compare students from two universities?', a: 'Not in one view. Results are kept separately for each college, and the grade scales differ: an A+ is 10 points at IGDTUW but 9 at NSUT and DTU.' },
            { q: 'Can I share a comparison?', a: 'Yes. The roll numbers are part of the page address, so copying the link shares the same comparison.' },
        ],
        guides: ['cgpa-statistics', 'grading-system'],
    },
    bulk: {
        heading: 'How bulk lookup works',
        intro: [
            'Paste a class list, a WhatsApp message or a spreadsheet column. The tool picks out names, roll numbers and college emails, then finds each student’s CGPA and rank.',
            'Roll numbers give an exact match. A name can match several students, so you are asked to choose the right one. Adding the batch year narrows the list.',
            'Each result also shows the CGPA after the best subject drop. “Auto” uses two drops for 4th year students and one for everyone else.',
        ],
        faqs: [
            { q: 'How many students can I look up at once?', a: 'Up to 500 entries in one go.' },
            { q: 'Is my list stored?', a: 'It stays in your browser tab so it is still there when you come back from a profile, and is cleared when you close the tab. The names and roll numbers are sent to our server only to look them up.' },
            { q: 'Why was someone not found?', a: 'Check the spelling and the selected college first. Their result may also not be on the site yet.' },
        ],
        guides: ['subject-drops', 'cgpa-calculation'],
    },
    battle: {
        heading: 'What the battle compares',
        intro: [
            'Pick two branches or two batches to compare their average, highest and lowest CGPA, number of students, and number of top performers (a CGPA of 8.5 or more). The chart below the scores shows how each side’s CGPAs are spread.',
            'Size matters here. A branch with 600 students will nearly always have more top performers than one with 60, so look at the average and the shape of the chart as well as the winner.',
        ],
        faqs: [
            { q: 'Does winning mean a branch is better?', a: 'No. It is a light-hearted comparison of past results. It says nothing about teaching, placements or how hard the subjects are.' },
            { q: 'Why do newer batches look different?', a: 'They have finished fewer semesters. First-year results are often lower than later ones, so a newer batch’s average can rise as it progresses.' },
        ],
        guides: ['cgpa-statistics'],
    },
    twin: {
        heading: 'How your academic twin is found',
        intro: [
            'We compare your record with students who have a similar CGPA and give each a match score. When full subject data is available, grades in subjects you both took count for 30%, your SGPA pattern across semesters 25%, and overall CGPA, shared subjects and your mix of grades 15% each.',
            'The results mix students from your own branch with some from others, so you can also see who has a similar record on a different path.',
        ],
        faqs: [
            { q: 'What can I use a twin for?', a: 'A match who is a year or two ahead has already taken the subjects you are about to. Their later semesters can show how a record like yours tends to develop, though it is not a prediction.' },
            { q: 'Why is my best match below 100%?', a: 'Two students rarely have the same grades in every subject. A score above 90% already means a very similar record.' },
        ],
        guides: ['choosing-subjects', 'raise-your-cgpa'],
    },
    wrapped: {
        heading: 'What is in your Wrapped',
        intro: [
            'Semester Wrapped turns one semester into a short story: your SGPA, how it changed since the last semester, your best and toughest subjects, and where you stood in your batch.',
            'The numbers come straight from your results. The short written summary is produced by an AI model from those same numbers, so read it as commentary rather than an official remark.',
        ],
        faqs: [
            { q: 'What information does the AI see?', a: 'Your name, roll number, branch, batch, and that semester’s SGPA, subject codes and grades. The finished text is saved so it doesn’t have to be generated again.' },
            { q: 'Can I share it?', a: 'Yes. The last slide is a card made for sharing, and each Wrapped also has its own link.' },
            { q: 'Why is a semester missing?', a: 'Only semesters we have results for can be wrapped. If you pick one we don’t have, the page lists the ones available.' },
        ],
        guides: ['cgpa-calculation', 'raise-your-cgpa'],
    },
    profile: {
        heading: 'What a profile shows',
        intro: [
            'A profile brings a student’s results into one place: CGPA, ranks in the branch and university, credits, the mix of grades, SGPA by semester, and every subject with its grade.',
            'It also shows how the CGPA would change with the best subject drop, and links to the Playground to try other options.',
        ],
        faqs: [
            { q: 'Something on my profile is wrong. What should I do?', a: 'Compare it with your official marksheet first, since that is always the correct record. If ours is wrong, tell us through the Contact page with your roll number and what needs fixing.' },
            { q: 'Can I have my profile removed?', a: 'Yes, you can ask for that through the Contact page. We will check that the request comes from you before acting on it.' },
            { q: 'Is this an official result?', a: 'No. ResultHub is an independent student project. Use the documents issued by your university for anything official.' },
        ],
        guides: ['cgpa-calculation', 'grading-system', 'cgpa-statistics'],
    },
} satisfies Record<string, ToolGuideContent>;

export type ToolId = keyof typeof content;
export const TOOL_GUIDES: Record<ToolId, ToolGuideContent> = content;
