import { Bangers, Balsamiq_Sans } from 'next/font/google';
import { site } from '@/config/site';
import './globals.css';

const display = Bangers({ subsets: ['latin'], weight: '400', variable: '--font-display' });
const body = Balsamiq_Sans({ subsets: ['latin'], weight: ['400', '700'], style: ['normal', 'italic'], variable: '--font-body' });

export const metadata = {
  title: site.title,
  description: site.description,
  icons: { icon: '/assets/logo.webp' },
};

export const viewport = { width: 'device-width', initialScale: 1, themeColor: '#F5F0E6' };

// Turn on motion mode before first paint, so the comic-wall intro covers the hero
// from the very first frame instead of appearing once the page has loaded.
// Must match the check in components/ScrollMotion.jsx.
const motionBoot = `try{if(!matchMedia('(prefers-reduced-motion: reduce)').matches&&innerHeight<=1300&&innerWidth>900&&Element.prototype.animate)document.documentElement.classList.add('motion')}catch(e){}`;

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: motionBoot }} />
      </head>
      <body>
        <div className="grain" aria-hidden="true" />
        {children}
      </body>
    </html>
  );
}
