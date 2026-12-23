import { site, navLinks } from '@/config/site';
import { asset } from '@/lib/assets';

export default function Footer() {
  return (
    <footer>
      <div className="wrap" style={{ paddingTop: 56, paddingBottom: 40 }}>
        <span className="tbc">TO BE CONTINUED...</span>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(200px,1fr))', gap: 30, marginTop: 40 }}>
          <div>
            <img src={asset('logo.webp')} loading="lazy" alt="RUSH logo" style={{ width: 100 }} />
            <p style={{ fontSize: 15, lineHeight: 1.55, margin: '10px 0 0' }}>
              RUSH {site.volume}, {site.theme}. Every great story begins with a blank page.
            </p>
          </div>
          <div>
            <div className="bang" style={{ fontSize: 24, color: 'var(--y)' }}>Jump to</div>
            <p style={{ fontSize: 15, lineHeight: 1.9, margin: '8px 0 0' }}>
              {navLinks.slice(0, 4).map((l) => (
                <span key={l.href}><a href={l.href}>{l.label}</a><br /></span>
              ))}
            </p>
          </div>
          <div>
            <div className="bang" style={{ fontSize: 24, color: 'var(--y)' }}>Contact</div>
            <p style={{ fontSize: 15, lineHeight: 1.7, margin: '8px 0 0' }}>
              <a href={`mailto:${site.contact.email}`} style={{ color: 'var(--b)' }}>{site.contact.email}</a>
              <br />{site.contact.phone}
              <br />{site.contact.address}
            </p>
          </div>
          <div>
            <div className="bang" style={{ fontSize: 24, color: 'var(--y)' }}>Follow</div>
            <p style={{ fontSize: 15, lineHeight: 1.9, margin: '8px 0 0' }}>
              {site.social.map((s) => (
                <span key={s.href}><a href={s.href}>{s.label}</a><br /></span>
              ))}
            </p>
          </div>
        </div>
        <p style={{ textAlign: 'center', fontSize: 13, color: '#aaa', margin: '40px 0 0' }}>
          © 2027 RUSH, IIM Ranchi. All rights reserved.
        </p>
      </div>
      <div className="ft-big" aria-hidden="true">
        {['R', 'U', 'S', 'H'].map((l, i) => <span key={l} className={`l${i}`}><b>{l}</b></span>)}
      </div>
    </footer>
  );
}
