import { Experience } from '@/components/experience';
import { Hero } from '@/components/hero';
import { Navigation } from '@/components/navigation';

export default function Home() {
  return <>
    <a className="skip-link" href="#home">Skip to content</a>
    <Navigation />
    <main><Experience><Hero /></Experience></main>
  </>;
}
