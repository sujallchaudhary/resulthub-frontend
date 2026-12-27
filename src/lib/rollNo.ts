/** NSUT (2024UEE4639) or DTU (2K22/EE/138, 23/ME/323) roll number typed in full. */
const FULL_ROLL = /^\d{4}[A-Z]{3}\d{4}$|^\d[A-Z0-9]{1,3}\/[A-Z]{2,4}\/\d{1,4}$/;
/** IGDTUW roll numbers are 11 digits. */
const IGDTUW_ROLL = /^\d{11}$/;

/** The normalised roll number if `text` is a complete one, else null (treat it as a name). */
export function parseFullRollNo(text: string): string | null {
    const t = text.trim().toUpperCase();
    return FULL_ROLL.test(t) || IGDTUW_ROLL.test(t) ? t : null;
}

export type CollegeId = 'nsut' | 'dtu' | 'igdtuw';

/** Each college writes roll numbers its own way, so a complete one tells us the college. */
export function collegeOfRoll(rollNo: string): CollegeId | null {
    const roll = parseFullRollNo(rollNo);
    if (!roll) return null;
    return roll.includes('/') ? 'dtu' : IGDTUW_ROLL.test(roll) ? 'igdtuw' : 'nsut';
}

/** The college of the student a page is about, e.g. /student/23/ME/323 or /wrapped/23/ME/323/4. */
export function collegeOfPath(pathname: string): CollegeId | null {
    const match = pathname.match(/^\/(student|twin|playground|wrapped)\/(.+)$/);
    if (!match) return null;
    let rest = match[2];
    try { rest = decodeURIComponent(rest); } catch { /* keep it as it is */ }
    return collegeOfRoll(match[1] === 'wrapped' ? rest.replace(/\/\d$/, '') : rest);
}
