import { site, partnerStats, pastSponsors } from '@/config/site';
import { asset } from '@/lib/assets';

export default function Partners() {
  return (
    <section id="partners" className="sec">
      <div className="wrap partners-grid">
        <div>
          <span className="caption slam">A word from our sponsors...</span>
          <h2 className="h2 ink print" style={{ fontSize: 66, color: 'var(--r)', marginTop: 14 }}>PARTNER WITH RUSH</h2>
          <p style={{ fontSize: 18, lineHeight: 1.6, margin: '16px 0 22px' }}>
            Every comic has its sponsors page. This is ours. Put your brand in front of students from India&apos;s top
            B-schools: Title, Co-, Associate and Event slots are open for Vol. 12, plus partner roles from food and drinks
            to travel.
          </p>
          <a className="btn" href={`mailto:${site.contact.email}`}>Become a sponsor</a>
        </div>
        <div>
          <div className="mini slam">
            {partnerStats.map((s) => (
              <div key={s.label} style={s.bg ? { background: s.bg } : undefined}>
                <b>{s.value}</b>
                <span>{s.label}</span>
              </div>
            ))}
          </div>
          <h3 className="bang" style={{ fontSize: 30, margin: '28px 0 0' }}>Brands that powered RUSH</h3>
          <div className="chipwall">
            {pastSponsors.map((b) => (
              <span key={b}>{b}</span>
            ))}
          </div>
        </div>
      </div>
      <img className="px pt-stk" src={asset('masks.webp')} loading="lazy" alt="" aria-hidden="true" />
      <img className="px pt-stk two" src={asset('hype.webp')} loading="lazy" alt="" aria-hidden="true" />
    </section>
  );
}
