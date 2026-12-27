import { ProfileEntry } from '@/components/ProfileEntry';
import { ToolGuide } from '@/components/content/ToolGuide';
import { unlistedSeo } from '@/lib/seo';

export const metadata = unlistedSeo('Your Profile', 'Open your NSUT, DTU or IGDTUW profile by name or roll number to see grades, ranks and SGPA for each semester.');

export default function ProfilePage() {
    return (
        <>
            <ProfileEntry />
            <ToolGuide tool="profile" />
        </>
    );
}
