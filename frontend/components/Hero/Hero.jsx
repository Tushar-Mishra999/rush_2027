import { site } from '@/config/site';
import styles from './Hero.module.css';

export default function Hero() {
  return (
    <section className={styles.hero} aria-labelledby="hero-title">
      <div className={styles.glow} aria-hidden="true" />
      <div className={styles.grid} aria-hidden="true" />

      <header className={styles.nav}>
        <span className={styles.logo}>{site.name}</span>
        <span className={styles.badge}>{site.college}</span>
      </header>

      <div className={styles.content}>
        <p className={styles.eyebrow}>The annual college fest</p>
        <h1 id="hero-title" className={styles.title}>
          {site.name}
        </h1>
        <p className={styles.tagline}>{site.tagline}</p>

        <ul className={styles.meta}>
          <li>{site.dateLabel}</li>
          <li>{site.venue}</li>
        </ul>

        <div className={styles.actions}>
          <a href="#" className={`${styles.btn} ${styles.primary}`}>
            Register Now
          </a>
          <a href="#" className={`${styles.btn} ${styles.ghost}`}>
            Explore Events
          </a>
        </div>
      </div>

      <div className={styles.scroll} aria-hidden="true">
        <span />
      </div>
    </section>
  );
}
