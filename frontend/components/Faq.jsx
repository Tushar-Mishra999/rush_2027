import { faqs } from '@/config/site';
import { asset } from '@/lib/assets';

export default function Faq() {
  return (
    <section id="qa" className="sec" style={{ paddingTop: 30 }}>
      <div className="wrap">
        <span className="caption slam">Reader mail...</span>
        <h2 className="h2 ink print" style={{ fontSize: 72, color: 'var(--b)', marginTop: 14 }}>GOT QUESTIONS?</h2>
        <div className="chat">
          {faqs.map((f) => (
            <div className="qa slam" key={f.q}>
              <div className="qq">{f.q}</div>
              <div className="aa">{f.a}</div>
            </div>
          ))}
        </div>
      </div>
      <img className="px" src={asset('arrow.webp')} loading="lazy" alt="" aria-hidden="true" style={{ position: 'absolute', left: '2%', top: 40, width: 110 }} />
    </section>
  );
}
