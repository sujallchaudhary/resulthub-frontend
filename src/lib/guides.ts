interface Guide {
    title: string;
    /** Shorter title for search results, when the page title is too long. */
    seoTitle?: string;
    description: string;
}

export const GUIDES = {
    'cgpa-calculation': {
        title: 'How SGPA and CGPA are calculated',
        description: 'The SGPA and CGPA formulas with a full worked example, what a failed subject does to each, and why averaging your SGPAs gives the wrong answer.',
    },
    'grading-system': {
        title: 'Grade points at NSUT, DTU and IGDTUW',
        description: 'What each letter grade is worth at the three universities, and why an A+ is 9 points at NSUT and DTU but 10 at IGDTUW.',
    },
    'cgpa-statistics': {
        title: 'What is a good CGPA? Real averages by batch and branch',
        seoTitle: 'What Is a Good CGPA at NSUT, DTU & IGDTUW?',
        description: 'Average CGPA, the share of students above 8 and 9, and branch medians for NSUT, DTU and IGDTUW, worked out from the results on this site.',
    },
    'subject-drops': {
        title: 'How much does dropping a subject raise your CGPA?',
        description: 'The formula for the CGPA gain from dropping a subject, worked examples, and why the lowest grade is not always the best one to drop.',
    },
    'raise-your-cgpa': {
        title: 'What SGPA do you need to reach your target CGPA?',
        description: 'Work out the average SGPA you need for a target CGPA, with tables showing what is still reachable after your 1st, 2nd and 3rd year.',
    },
    'choosing-subjects': {
        title: 'How to choose electives using past results',
        description: 'How to read average grades, low-grade rates and relative difficulty for a subject before you register, and the traps in each number.',
    },
} satisfies Record<string, Guide>;

export type GuideSlug = keyof typeof GUIDES;
export const GUIDE_SLUGS = Object.keys(GUIDES) as GuideSlug[];
