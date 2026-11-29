import Hero from '@/components/Hero';
import NewsFeed from '@/components/NewsFeed';
import Activities from '@/components/Activities';
import MemberPortal from '@/components/MemberPortal';

// Forsiden: velkomst med værstripe øverst, deretter nyheter (Sanity),
// kommende aktiviteter (Rubic) og medlemsportal.
export default function HomePage() {
  return (
    <>
      <Hero />
      <NewsFeed />
      <Activities />
      <MemberPortal />
    </>
  );
}
