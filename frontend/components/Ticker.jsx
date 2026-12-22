import { events, tickerNotes } from '@/config/site';

// Two crossing tapes. Extras.jsx speeds them up with the scroll.
export default function Ticker() {
  const names = events.map((e) => e.name);
  const row = (items) => (
    <div className="tk-run">
      {[0, 1].map((k) => (
        <div key={k}>
          {items.map((t) => <span key={t}>{t}<i>★</i></span>)}
        </div>
      ))}
    </div>
  );
  return (
    <div className="tk" aria-hidden="true">
      <div className="tk-tape a">{row(names)}</div>
      <div className="tk-tape b">{row([...tickerNotes, ...tickerNotes.map((t) => `${t} `)])}</div>
    </div>
  );
}
