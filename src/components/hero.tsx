import { Arrow } from './icons';

export function Hero() {
  return <section id="home" className="hero stage-chapter" aria-labelledby="hero-title" tabIndex={-1}>
    <div className="shell hero-inner">
      <div className="hero-copy">
        <p className="eyebrow"><i /> TJP AQUIFER</p>
        <h1 id="hero-title">More Than<br /><em>Water.</em></h1>
        <p className="hero-description">Discover the possibilities of water — from purification and supply to technology, education and business opportunities.</p>
        <div className="hero-actions">
          <a className="button button-primary" href="#details">Explore the Experience <Arrow down /></a>
          <a className="button button-secondary" href="#solutions">Discover Our Solutions <Arrow /></a>
        </div>
      </div>
      <div className="hero-index" aria-hidden="true"><b>01</b><span />05</div>
      <div className="hero-folio">
        <a href="#details"><Arrow down /> <span>Scroll to explore</span></a>
        <span className="edition">THE FLUID EXPERIENCE <i /> VOL. 007</span>
      </div>
    </div>
  </section>;
}
