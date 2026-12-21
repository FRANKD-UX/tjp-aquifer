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
