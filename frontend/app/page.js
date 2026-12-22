import Nav from '@/components/Nav';
import Hero from '@/components/Hero';
import Ticker from '@/components/Ticker';
import Countdown from '@/components/Countdown';
import Origin from '@/components/Origin';
import HeroSelect from '@/components/HeroSelect';
import Events from '@/components/Events';
import Archive from '@/components/Archive';
import PhotoWall from '@/components/PhotoWall';
import Partners from '@/components/Partners';
import Faq from '@/components/Faq';
import CoverMaker from '@/components/CoverMaker';
import Footer from '@/components/Footer';
import ScrollMotion from '@/components/ScrollMotion';
import Extras from '@/components/Extras';

export default function Home() {
  return (
    <>
      <Nav />
      <Hero />
      <main>
        <Ticker />
        <Countdown />
        <Origin />
        <HeroSelect />
        <Events />
        <Archive />
        <PhotoWall />
        <Partners />
        <Faq />
        <CoverMaker />
      </main>
      <Footer />
      <ScrollMotion />
      <Extras />
    </>
  );
}
