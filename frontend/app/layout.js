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

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`}>
      <body>
        <div className="grain" aria-hidden="true" />
        {children}
      </body>
    </html>
  );
}
