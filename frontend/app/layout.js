import { Bangers, Balsamiq_Sans } from 'next/font/google';
import { site } from '@/config/site';
import { asset } from '@/lib/assets';
import './globals.css';

const display = Bangers({ subsets: ['latin'], weight: '400', variable: '--font-display' });
const body = Balsamiq_Sans({ subsets: ['latin'], weight: ['400', '700'], style: ['normal', 'italic'], variable: '--font-body' });

export const metadata = {
  title: site.title,
  description: site.description,
  icons: { icon: asset('logo.webp') },
};

export const viewport = { width: 'device-width', initialScale: 1, themeColor: '#F5F0E6' };

// Turn on motion mode before first paint, so the opening covers the hero
// from the very first frame instead of appearing once the page has loaded.
// Must match the check in components/ScrollMotion.jsx. `intro` plays the opening as an
// overlay on screens that don't get scroll motion (see components/Intro.jsx).
const motionBoot = `try{var m=!matchMedia('(prefers-reduced-motion: reduce)').matches;if(m&&!location.hash)document.documentElement.classList.add('intro');if(m&&innerHeight<=1300&&innerHeight>500&&innerWidth>900&&Element.prototype.animate)document.documentElement.classList.add('motion')}catch(e){}`;

// background pictures for globals.css (addresses are built in lib/assets.js)
const pictures = {
  '--grain': `url(${asset('grain.png')})`,
  '--burst': `url(${asset('burst.webp')})`,
  '--burst-s': `url(${asset('burst-900.webp')})`,
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`} style={pictures} suppressHydrationWarning>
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
