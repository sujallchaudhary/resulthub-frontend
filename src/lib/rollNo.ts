/** NSUT (2024UEE4639) or DTU (2K22/EE/138, 23/ME/323) roll number typed in full. */
const FULL_ROLL = /^\d{4}[A-Z]{3}\d{4}$|^\d[A-Z0-9]{1,3}\/[A-Z]{2,4}\/\d{1,4}$/;
/** IGDTUW roll numbers are 11 digits. */
const IGDTUW_ROLL = /^\d{11}$/;

/** The normalised roll number if `text` is a complete one, else null (treat it as a name). */
export function parseFullRollNo(text: string): string | null {
    const t = text.trim().toUpperCase();
    return FULL_ROLL.test(t) || IGDTUW_ROLL.test(t) ? t : null;
}
