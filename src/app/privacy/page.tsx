import { pageSeo } from '@/lib/seo';
import Link from 'next/link';
import { ContentPage } from '@/components/content/ContentPage';
import { CONTACT_EMAIL, POLICY_UPDATED } from '@/lib/site';

export const metadata = pageSeo({
    title: 'Privacy Policy',
    description: 'What ResultHub stores, which cookies and third parties it uses for analytics and ads, and how to correct or remove your academic record.',
    path: '/privacy',
});

const External = ({ href, children }: { href: string; children: string }) => <a href={href} target="_blank" rel="noopener noreferrer">{children}</a>;

export default function PrivacyPage() {
    return (
        <ContentPage title="Privacy Policy" description={`Last updated ${POLICY_UPDATED}`}>
            <p>ResultHubNSUT (“ResultHub”, “we”) is an independent student project that makes NSUT, DTU and IGDTUW results searchable. This page explains what information the site holds and what happens when you visit. You don’t need an account to use it.</p>

            <h2>Academic records on this site</h2>
            <p>We show students’ names, roll numbers, branches, batches, grades, SGPA, CGPA and ranks. These were read from official result documents using software (OCR), and ranks and statistics are calculated from them. We don’t publish phone numbers, home addresses or dates of birth.</p>
            <p>Profile pages are public and can appear in search engines such as Google.</p>
            <h3>Correcting or removing your record</h3>
            <p>If your record is wrong, or you want it taken off the site, <Link href="/contact">contact us</Link> with your roll number. We will ask you to show that the record is yours before we change or remove it. A removed page can stay in search results for a while, until the search engine visits it again.</p>

            <h2>Information collected when you visit</h2>
            <ul>
                <li><strong>Searches.</strong> Names, roll numbers and lists you enter are sent to our server to find matching results.</li>
                <li><strong>Profile views.</strong> Each profile has a view counter. It stores a number, not who viewed it.</li>
                <li><strong>Technical data.</strong> Like most websites, our servers and hosting providers may process your IP address, browser type and the pages requested, to deliver the site and keep it secure.</li>
            </ul>

            <h2>What is stored in your browser</h2>
            <p>We use your browser’s local storage to remember your chosen college, your light or dark theme, the last roll number you used, and which announcements you have seen. Your bulk lookup list is kept until you close the tab. You can delete all of this by clearing the site’s data in your browser.</p>

            <h2>Analytics</h2>
            <p>We use Google Analytics to understand which pages are used. It sets cookies and collects information such as pages visited, approximate location and device type. You can block it with the <External href="https://tools.google.com/dlpage/gaoptout">Google Analytics opt-out add-on</External>.</p>

            <h2>Advertising and cookies</h2>
            <p>We use, or may use, Google AdSense to show ads that help pay for the site.</p>
            <ul>
                <li>Third-party vendors, including Google, use cookies to serve ads based on your earlier visits to this website or other websites.</li>
                <li>Google’s use of advertising cookies lets it and its partners serve ads to you based on your visits to this site and other sites on the internet.</li>
                <li>You can turn off personalised advertising in <External href="https://www.google.com/settings/ads">Google Ads Settings</External>. For other vendors that use cookies for personalised ads, you can opt out at <External href="https://www.aboutads.info/choices/">aboutads.info</External>.</li>
            </ul>
            <p>Google explains how it uses this information in <External href="https://policies.google.com/technologies/partner-sites">How Google uses information from sites or apps that use our services</External>. You can also block cookies in your browser settings. The site will still work.</p>

            <h2>Other services we use</h2>
            <ul>
                <li><strong>AI summaries.</strong> When a Semester Wrapped is created, the student’s name, roll number, branch, batch and that semester’s grades are sent to an AI provider (Nebius), which writes the short summary. We save the text so it isn’t generated again.</li>
                <li><strong>Avatars.</strong> The picture on a profile is drawn by <External href="https://www.dicebear.com">DiceBear</External>. Your browser requests it using the name on that profile.</li>
            </ul>
            <p>We don’t sell personal information.</p>

            <h2>How long we keep information</h2>
            <p>Academic records stay on the site while it is running, unless they are removed on request. Google keeps analytics and advertising data under its own policies.</p>

            <h2>Children</h2>
            <p>The site is meant for university students. It is not directed at children under 13, and we don’t knowingly collect information from them.</p>

            <h2>Links to other sites</h2>
            <p>Some pages link to websites we don’t run. Their own privacy policies apply once you leave ResultHub.</p>

            <h2>Changes</h2>
            <p>If this policy changes, we will update this page and the date at the top.</p>

            <h2>Contact</h2>
            <p>For privacy questions, use the <Link href="/contact">Contact page</Link>{CONTACT_EMAIL && <> or email <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a></>}.</p>
        </ContentPage>
    );
}
