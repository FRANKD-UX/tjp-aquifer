import { Experience } from '@/components/experience';
import { Hero } from '@/components/hero';
import { Navigation } from '@/components/navigation';
import { DepthChapters, Science } from '@/components/chapters';
import { Footer, Solutions } from '@/components/solutions';

export default function Home() {
  return <>
    <a className="skip-link" href="#home">Skip to content</a>
    <Navigation />
    <main>
      <Experience><Hero /><DepthChapters /></Experience>
      <Science />
      <Solutions />
    </main>
    <Footer />
  </>;
}
