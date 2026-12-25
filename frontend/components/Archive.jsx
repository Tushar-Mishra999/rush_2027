import { archive } from '@/config/site';
import { asset } from '@/lib/assets';

export default function Archive() {
  return (
    <section id="archive" className="sec dots" style={{ backgroundColor: 'var(--y)', borderBottom: '4px solid var(--k)' }}>
      <div className="wrap">
        <span className="caption slam" style={{ background: '#fff' }}>The story so far...</span>
        <h2 className="h2 ink print" style={{ fontSize: 72, color: '#fff', marginTop: 14 }}>THE ARCHIVE</h2>
        <div className="tl" aria-hidden="true">
          <i />
          <span><img src={asset('ball.webp')} loading="lazy" alt="" /></span>
        </div>
        <div className="years">
          {archive.map((y) => (
            <div key={y.year} className={y.now ? 'yr now slam' : 'yr slam'}>
              <b style={{ color: y.color }}>{y.year}</b>
              <p style={y.now ? { fontWeight: 700 } : undefined}>{y.text}</p>
            </div>
          ))}
        </div>
      </div>
      <img className="stamp" src={asset('champions.webp')} loading="lazy" alt="" aria-hidden="true" style={{ position: 'absolute', right: '4%', top: 40, width: 210, rotate: '6deg' }} />
    </section>
  );
}
