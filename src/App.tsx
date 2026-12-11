import { useState } from 'react';
import { LoadingVideoOverlay } from './components/LoadingVideoOverlay';
import { Navbar } from './components/Navbar';
import { HERO_SLIDES, HeroSection } from './components/HeroSection';
import { ProductShowcaseSection } from './components/ProductShowcaseSection';
import { ProductSpotlightSection } from './components/ProductSpotlightSection';
import { ExploreProductsSection } from './components/ExploreProductsSection';
import { BrandStorySection } from './components/BrandStorySection';
import { UpcomingProductsSection } from './components/UpcomingProductsSection';
import { DistributorsSection } from './components/DistributorsSection';
import { FaqSection } from './components/FaqSection';
import { FooterSection } from './components/FooterSection';

function App() {
  const [activeSlide, setActiveSlide] = useState(0);

  return (
    <div className="min-h-screen w-full overflow-x-clip bg-[var(--bg-obsidian)] text-[var(--text-ivory)]">
      <LoadingVideoOverlay />
      <Navbar
        activeSlide={activeSlide}
        totalSlides={HERO_SLIDES.length}
      />
      <main>
        <div id="home">
          <HeroSection activeSlide={activeSlide} onSlideChange={setActiveSlide} />
        </div>
        <ProductShowcaseSection />
        <ProductSpotlightSection />
        <ExploreProductsSection />
        <BrandStorySection />
        <UpcomingProductsSection />
        <DistributorsSection />
        <FaqSection />
      </main>
      <FooterSection />
    </div>
  );
}

export default App;
