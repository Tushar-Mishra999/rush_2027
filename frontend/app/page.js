import Nav from '@/components/Nav';
import Hero from '@/components/Hero';
import Origin from '@/components/Origin';
import Events from '@/components/Events';
import Archive from '@/components/Archive';
import Partners from '@/components/Partners';
import Faq from '@/components/Faq';
import Footer from '@/components/Footer';
import ScrollMotion from '@/components/ScrollMotion';

export default function Home() {
  return (
    <>
      <Nav />
      <Hero />
      <main>
        <Origin />
        <Events />
        <Archive />
        <Partners />
        <Faq />
      </main>
      <Footer />
      <ScrollMotion />
    </>
  );
}
