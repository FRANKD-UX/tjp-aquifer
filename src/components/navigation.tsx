'use client';

import { useRef, useState } from 'react';
import { navigation } from '@/content/editorial';
import { sitePath } from '@/lib/assets';
import { Mark } from './icons';

export function Wordmark() {
  return <a className="wordmark" href="#home" aria-label="TJP Aquifer home">
    <Mark /><span><strong>TJP</strong> AQUIFER</span>
  </a>;
}

export function Navigation() {
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);

  return <header className="site-header" onKeyDown={(event) => {
    if (event.key === 'Escape' && open) { setOpen(false); button.current?.focus(); }
  }}>
    <div className="shell header-inner">
      <Wordmark />
      <button ref={button} className="menu-toggle" type="button" aria-expanded={open} aria-controls="main-nav" onClick={() => setOpen(!open)}>
        {open ? 'Close' : 'Menu'} <span aria-hidden="true">{open ? '−' : '+'}</span>
      </button>
      <nav id="main-nav" className="main-nav" aria-label="Main navigation" data-open={open}>
        {navigation.map(([label, id]) => <a key={id} href={id === 'water' ? sitePath('/water/') : `#${id}`} onClick={() => setOpen(false)}>{label}</a>)}
      </nav>
    </div>
  </header>;
}
