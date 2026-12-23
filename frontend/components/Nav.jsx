import { site, navLinks } from '@/config/site';
import { asset } from '@/lib/assets';

// Hidden until the opening sequence is scrolled past (ScrollMotion toggles `.show`).
export default function Nav() {
  return (
    <nav className="top" id="nav">
      <div className="wrap">
        <a href="#top" style={{ display: 'flex', alignItems: 'center', gap: 10, textDecoration: 'none' }}>
          <img src={asset('logo.webp')} alt="RUSH logo" style={{ width: 52, height: 52, objectFit: 'contain' }} />
          <span className="bang" style={{ fontSize: 23, color: 'var(--r)' }}>{site.volume.toUpperCase()}</span>
        </a>
        <div className="links">
          {navLinks.map((l) => (
            <a key={l.href} href={l.href}>{l.label}</a>
          ))}
        </div>
        <a className="btn" href={site.links.register} style={{ fontSize: 20, padding: '6px 18px', boxShadow: '5px 5px 0 var(--k)' }}>
          Register
        </a>
      </div>
      <i className="nav-bar" aria-hidden="true" />
    </nav>
  );
}
