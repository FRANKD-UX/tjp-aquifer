import { sitePath } from '@/lib/assets';
import { Arrow, Mark } from './icons';

export function EditorialHeader() {
  return <>
    <a className="skip-link" href="#editorial-main">Skip to content</a>
    <header className="site-header">
      <div className="shell header-inner">
        <a className="wordmark" href={sitePath('/')} aria-label="TJP Aquifer home"><Mark /><span><strong>TJP</strong> AQUIFER</span></a>
        <a className="editorial-return" href={sitePath('/')}>The Fluid Experience <Arrow /></a>
      </div>
    </header>
  </>;
}

const journeys = [['/water/', 'Water'], ['/purification/', 'Purification'], ['/startup/', 'Business Startup'],
  ['/about/', 'About'], ['/learning/', 'Learning'], ['/contact/', 'Contact']] as const;

export function EditorialFooter({ current }: { current: (typeof journeys)[number][0] }) {
  return <footer className="shell editorial-footer">
    <div className="chapter-rule"><span>TJP AQUIFER</span><span>THE FLUID EXPERIENCE</span></div>
    <nav aria-label="Continue the experience">
      {journeys.filter(([path]) => path !== current).map(([path, name]) => <a className="text-link" key={path} href={sitePath(path)}>{name} <Arrow /></a>)}
    </nav>
  </footer>;
}
