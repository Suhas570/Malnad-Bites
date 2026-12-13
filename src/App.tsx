import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { LoadingVideoOverlay } from './components/LoadingVideoOverlay';
import { Navbar } from './components/Navbar';
import { HERO_SLIDES, HeroSection } from './components/HeroSection';
import { ProductShowcaseSection } from './components/ProductShowcaseSection';
import { ProductSpotlightSection } from './components/ProductSpotlightSection';
import { DeferredSection } from './components/DeferredSection';
import { FooterSection } from './components/FooterSection';
import { isLegalDocId, type LegalDocId } from './data/legalContent';

const ExploreProductsSection = lazy(() =>
  import('./components/ExploreProductsSection').then((m) => ({
    default: m.ExploreProductsSection,
  })),
);

const BrandStorySection = lazy(() =>
  import('./components/BrandStorySection').then((m) => ({ default: m.BrandStorySection })),
);
const UpcomingProductsSection = lazy(() =>
  import('./components/UpcomingProductsSection').then((m) => ({
    default: m.UpcomingProductsSection,
  })),
);
const DistributorsSection = lazy(() =>
  import('./components/DistributorsSection').then((m) => ({
    default: m.DistributorsSection,
  })),
);
const FaqSection = lazy(() =>
  import('./components/FaqSection').then((m) => ({ default: m.FaqSection })),
);
const LegalDocumentModal = lazy(() =>
  import('./components/LegalDocumentModal').then((m) => ({
    default: m.LegalDocumentModal,
  })),
);

const LEGAL_HASH_PREFIX = '#legal/';

function getLegalDocFromHash(hash: string): LegalDocId | null {
  if (!hash.startsWith(LEGAL_HASH_PREFIX)) return null;
  const candidate = hash.slice(LEGAL_HASH_PREFIX.length);
  return isLegalDocId(candidate) ? candidate : null;
}

function App() {
  const [activeSlide, setActiveSlide] = useState(0);
  const [activeLegalDoc, setActiveLegalDoc] = useState<LegalDocId | null>(() =>
    getLegalDocFromHash(window.location.hash),
  );

  useEffect(() => {
    const syncFromHash = () => {
      setActiveLegalDoc(getLegalDocFromHash(window.location.hash));
    };

    window.addEventListener('hashchange', syncFromHash);
    window.addEventListener('popstate', syncFromHash);
    return () => {
      window.removeEventListener('hashchange', syncFromHash);
      window.removeEventListener('popstate', syncFromHash);
    };
  }, []);

  const handleOpenLegal = useCallback((docId: LegalDocId) => {
    setActiveLegalDoc(docId);
    const targetHash = `${LEGAL_HASH_PREFIX}${docId}`;
    if (window.location.hash !== targetHash) {
      window.history.pushState(null, '', targetHash);
    }
  }, []);

  const handleSelectLegalTab = useCallback((docId: LegalDocId) => {
    setActiveLegalDoc(docId);
    const targetHash = `${LEGAL_HASH_PREFIX}${docId}`;
    if (window.location.hash !== targetHash) {
      window.history.replaceState(null, '', targetHash);
    }
  }, []);

  const handleCloseLegal = useCallback(() => {
    setActiveLegalDoc(null);
    if (window.location.hash.startsWith(LEGAL_HASH_PREFIX)) {
      window.history.replaceState(
        null,
        '',
        `${window.location.pathname}${window.location.search}`,
      );
    }
  }, []);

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
        <DeferredSection id="explore" minHeight={640}>
          <Suspense fallback={null}>
            <ExploreProductsSection />
          </Suspense>
        </DeferredSection>
        <DeferredSection id="our-story" minHeight={560}>
          <Suspense fallback={null}>
            <BrandStorySection />
          </Suspense>
        </DeferredSection>
        <DeferredSection id="upcoming-products" minHeight={520}>
          <Suspense fallback={null}>
            <UpcomingProductsSection />
          </Suspense>
        </DeferredSection>
        <DeferredSection id="distributors" minHeight={560}>
          <Suspense fallback={null}>
            <DistributorsSection />
          </Suspense>
        </DeferredSection>
        <DeferredSection id="faq" minHeight={480}>
          <Suspense fallback={null}>
            <FaqSection />
          </Suspense>
        </DeferredSection>
      </main>
      <FooterSection onOpenLegal={handleOpenLegal} />
      {activeLegalDoc !== null && (
        <Suspense fallback={null}>
          <LegalDocumentModal
            activeDoc={activeLegalDoc}
            onSelectDoc={handleSelectLegalTab}
            onClose={handleCloseLegal}
          />
        </Suspense>
      )}
    </div>
  );
}

export default App;
