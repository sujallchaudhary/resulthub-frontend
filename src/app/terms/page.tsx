import { pageSeo } from '@/lib/seo';
import Link from 'next/link';
import { ContentPage } from '@/components/content/ContentPage';
import { POLICY_UPDATED } from '@/lib/site';

export const metadata = pageSeo({
    title: 'Terms of Use and Disclaimer',
    description: 'The terms for using ResultHub. It is unofficial, results may contain errors, and your university’s documents are always the correct record.',
    path: '/terms',
});

export default function TermsPage() {
    return (
        <ContentPage title="Terms of Use and Disclaimer" description={`Last updated ${POLICY_UPDATED}`}>
            <p>By using ResultHubNSUT you agree to these terms. If you don’t agree with them, please don’t use the site.</p>

            <h2>This is not an official website</h2>
            <p>ResultHub is an independent student project. It is not run by, endorsed by or affiliated with NSUT, DTU, IGDTUW or any other university. University names are used only to say whose results are shown.</p>

            <h2>Accuracy of results</h2>
            <p>Results are read from published documents by software, and mistakes happen. Ranks, percentiles, statistics and difficulty labels are our own calculations. Your official marksheet and transcript are always the correct record. Don’t use this site as proof of a result for admissions, jobs or anything else official.</p>
            <p>If you find an error in your record, <Link href="/contact">tell us</Link>.</p>

            <h2>Calculators and suggestions</h2>
            <p>The CGPA calculator, Playground, drop suggestions and goal planner are estimates to help you plan. Some credits are estimated and are marked that way. They don’t tell you what your university allows, so confirm any decision about dropping or choosing a subject with your department.</p>

            <h2>Using the site fairly</h2>
            <p>Please don’t:</p>
            <ul>
                <li>use results to harass, shame or discriminate against anyone</li>
                <li>copy records in bulk or run automated tools that load the site heavily</li>
                <li>try to break, overload or get unauthorised access to the site</li>
                <li>pass off its pages or data as an official university source</li>
            </ul>
            <p>We may limit or block access if this happens.</p>

            <h2>Content and ownership</h2>
            <p>The design, code, guides and analysis on this site belong to its makers. You can link to pages and share screenshots or cards of your own results. Please ask before republishing guides or datasets.</p>

            <h2>Ads and outside links</h2>
            <p>The site may show ads and link to other websites. We don’t control them and aren’t responsible for what they contain. How ads use cookies is covered in the <Link href="/privacy">Privacy Policy</Link>.</p>

            <h2>Liability</h2>
            <p>The site is free and provided as it is, without any guarantee that it will be accurate, available or free of errors. As far as the law allows, we aren’t liable for losses that come from relying on it.</p>

            <h2>Changes and law</h2>
            <p>We may update these terms, and the date at the top will change when we do. They are governed by the laws of India.</p>
        </ContentPage>
    );
}
