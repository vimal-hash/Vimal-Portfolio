import { Nav } from '@/components/nav';
import { Hero } from '@/components/hero';
import { WorkGallery } from '@/components/work-gallery';
import { Stack } from '@/components/stack';
import { About } from '@/components/about';
import { Contact } from '@/components/contact';
import { Footer } from '@/components/footer';
import { Cursor } from '@/components/cursor';
import { Loader } from '@/components/loader';

export default function Home() {
  return (
    <>
      <Loader />
      <Cursor />
      <Nav />
      <main className="relative">
        <Hero />
        <WorkGallery />
        <Stack />
        <About />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
