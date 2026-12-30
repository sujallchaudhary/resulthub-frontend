import { pageSeo } from '@/lib/seo';
import { fetchFilteredStudents, fetchFilterOptions, Student } from '@/lib/data';
import { cacheBriefly } from '@/lib/cacheBriefly';
import HomeContent from '@/components/HomeContentClient';

export const metadata = pageSeo({
    title: 'NSUT & DTU Results with SGPA and Ranks',
    description: 'Search NSUT, DTU and IGDTUW results by name or roll number, or browse leaderboards by batch and branch with CGPA, rank and SGPA for each semester.',
    path: '/result',
});

// The same page for everyone, so Cloudflare can keep it: reading searchParams here would make
// every visit a server render. HomeContent applies ?batch=, ?branch= and ?name= in the browser.
export default async function ResultPage() {
  const { years: batches, branches } = await fetchFilterOptions();
  const batch = (batches.includes('2024') ? '2024' : batches[0]) || 'All';

  let students: Student[] = [];
  let total = 0;
  let totalPages = 1;

  try {
    const res = await fetchFilteredStudents(batch, 'All');
    if (res.success) {
      students = res.data;
      total = res.pagination.total;
      totalPages = res.pagination.totalPages;
    }
  } catch (e) {
    console.error('Failed to load students:', e);
  }
  if (students.length === 0) await cacheBriefly();

  return (
    <HomeContent
      batches={batches}
      branches={branches}
      currentBatch={batch}
      currentBranch="All"
      initialStudents={students}
      initialTotal={total}
      initialTotalPages={totalPages}
    />
  );
}
