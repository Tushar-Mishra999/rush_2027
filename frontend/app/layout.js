import { Space_Grotesk, Bebas_Neue } from 'next/font/google';
import { site } from '@/config/site';
import './globals.css';

const body = Space_Grotesk({ subsets: ['latin'], variable: '--font-body' });
const display = Bebas_Neue({ subsets: ['latin'], weight: '400', variable: '--font-display' });

export const metadata = {
  title: `${site.name} | ${site.tagline}`,
  description: site.description,
};

export const viewport = { width: 'device-width', initialScale: 1, themeColor: '#0a0a14' };

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${body.variable} ${display.variable}`}>
      <body>{children}</body>
    </html>
  );
}
