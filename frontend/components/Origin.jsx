import { powerStats } from '@/config/site';
import { asset, photoSet } from '@/lib/assets';

export default function Origin() {
  return (
    <section id="origin" className="sec">
      <div className="wrap">
        <div className="origin-row">
          <div className="card slam">
            <div className="ph">
              <img {...photoSet('guitar-projection', '(max-width:900px) 72vw, 360px')} loading="lazy" alt="Guitarist performing in front of a projection at RUSH" />
            </div>
            <h3>RUSH · POWER LEVEL</h3>
            {powerStats.map((s) => (
              <div className="stat" key={s.label}>
                <span>{s.label}</span>
                <div className={s.classified ? 'bar cls' : 'bar'}>
                  <i style={s.classified ? undefined : { '--w': s.width }} />
                </div>
                <b>{s.value}</b>
              </div>
            ))}
            <div className="move"><b>Special move:</b> three days, zero sleep.</div>
          </div>
          <div className="say-col">
            <div className="say slam">
              <h3>What is RUSH?</h3>
              RUSH is IIM Ranchi&apos;s flagship annual fest. Students from top B-schools across India show up to compete,
              perform and celebrate. Sports in the day, stages at night, and a case competition somewhere in between.
            </div>
            <div className="say slam" style={{ background: 'var(--g)' }}>
              <h3>What&apos;s waiting for you?</h3>
              Tournaments, dance and fashion showcases, solo stages, a proshow lineup we&apos;re keeping secret for now, and
              three days you&apos;ll be talking about all year.
            </div>
          </div>
        </div>
        <div className="tvrow">
          <div className="tv slam">
            <div className="scr">
              <img {...photoSet('dj', '(max-width:900px) 72vw, 1100px')} loading="lazy" alt="Still from a past RUSH proshow" />
              <div className="play" aria-hidden="true" />
            </div>
            <span className="lab">THEME FILM · COMING SOON</span>
            <span className="knobs"><i /><i /></span>
          </div>
        </div>
      </div>
      <img className="px" src={asset('sparkle.webp')} loading="lazy" alt="" aria-hidden="true" style={{ position: 'absolute', left: '2%', top: 120, width: 90 }} />
      <img className="px" src={asset('boom.webp')} loading="lazy" alt="" aria-hidden="true" style={{ position: 'absolute', right: '3%', top: 40, width: 170, rotate: '10deg' }} />
    </section>
  );
}
