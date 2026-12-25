import Hero from '@/components/Hero';
import NewsFeed from '@/components/NewsFeed';
import AnnualWheelTeaser from '@/components/AnnualWheelTeaser';
import Activities from '@/components/Activities';
import MemberPortal from '@/components/MemberPortal';

// Forsiden: velkomst med værstripe øverst, deretter nyheter (Sanity),
// lenke til årshjulet, kommende aktiviteter (Rubic) og medlemsportal.
export default function HomePage() {
  return (
    <>
      <Hero />
      <NewsFeed />
      <AnnualWheelTeaser />
      <Activities />
      <MemberPortal />
    </>
  );
}
