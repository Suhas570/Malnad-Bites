import { useEffect, useState } from 'react';

interface HeroSilkBackdropProps {
  activeSlide: number;
}

interface SilkPalette {
  id: string;
  foldA: string;
  foldB: string;
  foldC: string;
  sheen: string;
}

const SILK_PALETTES: SilkPalette[] = [
  {
    id: 'burgundy',
    foldA:
      'radial-gradient(ellipse 64% 52% at 68% 48%, rgba(168, 31, 58, 0.56) 0%, rgba(140, 22, 46, 0.48) 32%, rgba(58, 5, 16, 0.72) 60%, rgba(25, 2, 7, 0.88) 82%, transparent 96%)',
    foldB:
      'conic-gradient(from 132deg at 70% 50%, #190207 0deg, #8C162E 42deg, #A81F3A 68deg, #3A0510 112deg, #190207 154deg, #8C162E 204deg, #3A0510 256deg, #A81F3A 298deg, #190207 360deg)',
    foldC:
      'linear-gradient(126deg, rgba(25, 2, 7, 0.85) 14%, rgba(58, 5, 16, 0.78) 28%, rgba(140, 22, 46, 0.65) 40%, rgba(25, 2, 7, 0.82) 50%, rgba(168, 31, 58, 0.62) 61%, rgba(58, 5, 16, 0.84) 72%, rgba(140, 22, 46, 0.54) 82%, rgba(25, 2, 7, 0.9) 94%)',
    sheen:
      'linear-gradient(116deg, transparent 24%, rgba(168, 31, 58, 0.38) 41%, rgba(212, 168, 83, 0.14) 50%, rgba(140, 22, 46, 0.34) 59%, transparent 76%)',
  },
  {
    id: 'forest-emerald',
    foldA:
      'radial-gradient(ellipse 64% 52% at 68% 48%, rgba(26, 110, 71, 0.56) 0%, rgba(18, 89, 56, 0.48) 32%, rgba(10, 61, 38, 0.74) 60%, rgba(3, 23, 14, 0.9) 82%, transparent 96%)',
    foldB:
      'conic-gradient(from 132deg at 70% 50%, #03170E 0deg, #125938 42deg, #1A6E47 68deg, #0A3D26 112deg, #03170E 154deg, #125938 204deg, #0A3D26 256deg, #1A6E47 298deg, #03170E 360deg)',
    foldC:
      'linear-gradient(126deg, rgba(3, 23, 14, 0.88) 14%, rgba(10, 61, 38, 0.78) 28%, rgba(18, 89, 56, 0.66) 40%, rgba(3, 23, 14, 0.84) 50%, rgba(26, 110, 71, 0.62) 61%, rgba(10, 61, 38, 0.84) 72%, rgba(18, 89, 56, 0.56) 82%, rgba(3, 23, 14, 0.92) 94%)',
    sheen:
      'linear-gradient(116deg, transparent 24%, rgba(26, 110, 71, 0.38) 41%, rgba(212, 168, 83, 0.15) 50%, rgba(18, 89, 56, 0.34) 59%, transparent 76%)',
  },
  {
    id: 'mint-botanical',
    foldA:
      'radial-gradient(ellipse 64% 52% at 68% 48%, rgba(43, 168, 74, 0.54) 0%, rgba(26, 110, 40, 0.48) 32%, rgba(13, 74, 26, 0.74) 60%, rgba(5, 36, 13, 0.9) 82%, transparent 96%)',
    foldB:
      'conic-gradient(from 132deg at 70% 50%, #05240D 0deg, #1A6E28 42deg, #2BA84A 68deg, #0D4A1A 112deg, #05240D 154deg, #1A6E28 204deg, #0D4A1A 256deg, #2BA84A 298deg, #05240D 360deg)',
    foldC:
      'linear-gradient(126deg, rgba(5, 36, 13, 0.88) 14%, rgba(13, 74, 26, 0.78) 28%, rgba(26, 110, 40, 0.66) 40%, rgba(5, 36, 13, 0.84) 50%, rgba(43, 168, 74, 0.58) 61%, rgba(13, 74, 26, 0.84) 72%, rgba(26, 110, 40, 0.56) 82%, rgba(5, 36, 13, 0.92) 94%)',
    sheen:
      'linear-gradient(116deg, transparent 24%, rgba(43, 168, 74, 0.34) 41%, rgba(212, 168, 83, 0.16) 50%, rgba(26, 110, 40, 0.34) 59%, transparent 76%)',
  },
  {
    id: 'kashmir-navy-leaf',
    foldA:
      'radial-gradient(ellipse 64% 52% at 68% 48%, rgba(31, 111, 235, 0.44) 0%, rgba(7, 36, 82, 0.56) 34%, rgba(13, 74, 34, 0.72) 62%, rgba(3, 16, 41, 0.9) 84%, transparent 96%)',
    foldB:
      'conic-gradient(from 132deg at 70% 50%, #031029 0deg, #072452 42deg, #0D4A22 76deg, #1F6FEB 118deg, #031029 158deg, #0D4A22 206deg, #072452 256deg, #2BA84A 298deg, #031029 360deg)',
    foldC:
      'linear-gradient(126deg, rgba(3, 16, 41, 0.88) 14%, rgba(7, 36, 82, 0.78) 28%, rgba(13, 74, 34, 0.68) 40%, rgba(3, 16, 41, 0.84) 50%, rgba(31, 111, 235, 0.52) 61%, rgba(13, 74, 34, 0.82) 72%, rgba(7, 36, 82, 0.6) 82%, rgba(3, 16, 41, 0.92) 94%)',
    sheen:
      'linear-gradient(116deg, transparent 24%, rgba(43, 168, 74, 0.34) 41%, rgba(212, 168, 83, 0.16) 50%, rgba(31, 111, 235, 0.32) 59%, transparent 76%)',
  },
  {
    id: 'animals-forest-gold',
    foldA:
      'radial-gradient(ellipse 64% 52% at 68% 48%, rgba(41, 110, 24, 0.56) 0%, rgba(22, 74, 18, 0.5) 34%, rgba(7, 31, 8, 0.76) 62%, rgba(4, 18, 5, 0.92) 84%, transparent 96%)',
    foldB:
      'conic-gradient(from 132deg at 70% 50%, #071F08 0deg, #164A12 42deg, #296E18 72deg, #164A12 116deg, #071F08 156deg, #296E18 208deg, #164A12 256deg, #296E18 302deg, #071F08 360deg)',
    foldC:
      'linear-gradient(126deg, rgba(7, 31, 8, 0.88) 14%, rgba(22, 74, 18, 0.78) 28%, rgba(41, 110, 24, 0.64) 40%, rgba(7, 31, 8, 0.84) 50%, rgba(41, 110, 24, 0.6) 61%, rgba(22, 74, 18, 0.84) 72%, rgba(41, 110, 24, 0.54) 82%, rgba(7, 31, 8, 0.92) 94%)',
    sheen:
      'linear-gradient(116deg, transparent 24%, rgba(41, 110, 24, 0.36) 41%, rgba(212, 168, 83, 0.18) 50%, rgba(22, 74, 18, 0.34) 59%, transparent 76%)',
  },
  {
    id: 'noodles-forest-gold',
    foldA:
      'radial-gradient(ellipse 64% 52% at 68% 48%, rgba(33, 107, 44, 0.56) 0%, rgba(14, 69, 29, 0.5) 34%, rgba(5, 29, 12, 0.76) 62%, rgba(3, 18, 7, 0.92) 84%, transparent 96%)',
    foldB:
      'conic-gradient(from 132deg at 70% 50%, #051D0C 0deg, #0E451D 42deg, #216B2C 72deg, #0E451D 116deg, #051D0C 156deg, #216B2C 208deg, #0E451D 256deg, #216B2C 302deg, #051D0C 360deg)',
    foldC:
      'linear-gradient(126deg, rgba(5, 29, 12, 0.88) 14%, rgba(14, 69, 29, 0.78) 28%, rgba(33, 107, 44, 0.64) 40%, rgba(5, 29, 12, 0.84) 50%, rgba(33, 107, 44, 0.6) 61%, rgba(14, 69, 29, 0.84) 72%, rgba(33, 107, 44, 0.54) 82%, rgba(5, 29, 12, 0.92) 94%)',
    sheen:
      'linear-gradient(116deg, transparent 24%, rgba(33, 107, 44, 0.36) 41%, rgba(232, 185, 72, 0.18) 50%, rgba(14, 69, 29, 0.34) 59%, transparent 76%)',
  },
  {
    id: 'party-mix-crimson-blue',
    foldA:
      'radial-gradient(ellipse 64% 52% at 68% 48%, rgba(140, 16, 27, 0.58) 0%, rgba(89, 8, 16, 0.52) 34%, rgba(31, 3, 6, 0.78) 62%, rgba(18, 2, 4, 0.92) 84%, transparent 96%)',
    foldB:
      'conic-gradient(from 132deg at 70% 50%, #1F0306 0deg, #590810 42deg, #8C101B 74deg, #123678 116deg, #1F0306 156deg, #8C101B 206deg, #590810 256deg, #123678 302deg, #1F0306 360deg)',
    foldC:
      'linear-gradient(126deg, rgba(31, 3, 6, 0.88) 14%, rgba(89, 8, 16, 0.78) 28%, rgba(140, 16, 27, 0.66) 40%, rgba(31, 3, 6, 0.84) 50%, rgba(18, 54, 120, 0.44) 61%, rgba(89, 8, 16, 0.84) 72%, rgba(140, 16, 27, 0.56) 82%, rgba(31, 3, 6, 0.92) 94%)',
    sheen:
      'linear-gradient(116deg, transparent 24%, rgba(140, 16, 27, 0.38) 41%, rgba(212, 168, 83, 0.16) 50%, rgba(31, 111, 235, 0.24) 59%, transparent 76%)',
  },
  {
    id: 'kareche-crimson-obsidian',
    foldA:
      'radial-gradient(ellipse 64% 52% at 68% 48%, rgba(130, 17, 24, 0.58) 0%, rgba(77, 8, 13, 0.52) 34%, rgba(20, 3, 5, 0.78) 62%, rgba(12, 2, 3, 0.92) 84%, transparent 96%)',
    foldB:
      'conic-gradient(from 132deg at 70% 50%, #140305 0deg, #4D080D 42deg, #821118 72deg, #4D080D 116deg, #140305 156deg, #821118 206deg, #4D080D 256deg, #821118 302deg, #140305 360deg)',
    foldC:
      'linear-gradient(126deg, rgba(20, 3, 5, 0.88) 14%, rgba(77, 8, 13, 0.78) 28%, rgba(130, 17, 24, 0.66) 40%, rgba(20, 3, 5, 0.84) 50%, rgba(130, 17, 24, 0.62) 61%, rgba(77, 8, 13, 0.84) 72%, rgba(130, 17, 24, 0.56) 82%, rgba(20, 3, 5, 0.92) 94%)',
    sheen:
      'linear-gradient(116deg, transparent 24%, rgba(130, 17, 24, 0.38) 41%, rgba(212, 168, 83, 0.16) 50%, rgba(77, 8, 13, 0.34) 59%, transparent 76%)',
  },
  {
    id: 'moong-dal-cobalt-gold',
    foldA:
      'radial-gradient(ellipse 64% 52% at 68% 48%, rgba(20, 72, 148, 0.58) 0%, rgba(10, 45, 102, 0.52) 34%, rgba(4, 19, 46, 0.78) 62%, rgba(2, 11, 28, 0.92) 84%, transparent 96%)',
    foldB:
      'conic-gradient(from 132deg at 70% 50%, #04132E 0deg, #0A2D66 42deg, #144894 72deg, #0A2D66 116deg, #04132E 156deg, #144894 206deg, #0A2D66 256deg, #144894 302deg, #04132E 360deg)',
    foldC:
      'linear-gradient(126deg, rgba(4, 19, 46, 0.88) 14%, rgba(10, 45, 102, 0.78) 28%, rgba(20, 72, 148, 0.66) 40%, rgba(4, 19, 46, 0.84) 50%, rgba(20, 72, 148, 0.62) 61%, rgba(10, 45, 102, 0.84) 72%, rgba(20, 72, 148, 0.56) 82%, rgba(4, 19, 46, 0.92) 94%)',
    sheen:
      'linear-gradient(116deg, transparent 24%, rgba(20, 72, 148, 0.36) 41%, rgba(232, 185, 72, 0.18) 50%, rgba(10, 45, 102, 0.34) 59%, transparent 76%)',
  },
];

function SilkStack({
  palette,
  className,
  opacity,
}: {
  palette: SilkPalette;
  className?: string;
  opacity: number;
}) {
  return (
    <div
      className={`absolute inset-0 transition-opacity duration-[320ms] md:duration-[650ms] ease-[cubic-bezier(0.65,0,0.35,1)] ${className ?? ''}`}
      style={{ opacity }}
    >
      {/* Deep velvet crease & silk base concentrated behind right 60% stage */}
      <div
        className="hero-silk-fold-a absolute -inset-[18%] opacity-90 md:blur-2xl will-change-transform"
        style={{ background: palette.foldA }}
      />

      {/* Sculptural sweeping conic fabric folds */}
      <div
        className="hero-silk-fold-b absolute -inset-[18%] opacity-85 md:blur-[46px] will-change-transform"
        style={{ background: palette.foldB }}
      />

      {/* Diagonal draped silk waves behind the packet */}
      <div
        className="hero-silk-fold-c absolute -inset-[16%] opacity-75 md:blur-[28px] will-change-transform"
        style={{
          background: palette.foldC,
          maskImage:
            'radial-gradient(ellipse 72% 78% at 68% 50%, black 35%, rgba(0, 0, 0, 0.5) 68%, transparent 95%)',
          WebkitMaskImage:
            'radial-gradient(ellipse 72% 78% at 68% 50%, black 35%, rgba(0, 0, 0, 0.5) 68%, transparent 95%)',
        }}
      />

      {/* Satin edge crest & warm specular sheen */}
      <div
        className="hero-silk-sheen absolute -inset-[12%] md:blur-xl mix-blend-screen will-change-transform"
        style={{ background: palette.sheen }}
      />
    </div>
  );
}

export function HeroSilkBackdrop({ activeSlide }: HeroSilkBackdropProps) {
  const [currentSlide, setCurrentSlide] = useState(activeSlide);
  const [prevSlide, setPrevSlide] = useState<number | null>(null);
  const [exitingVisible, setExitingVisible] = useState(false);

  if (activeSlide !== currentSlide) {
    setPrevSlide(currentSlide);
    setCurrentSlide(activeSlide);
    setExitingVisible(true);
  }

  useEffect(() => {
    if (prevSlide === null) return;

    let raf1 = 0;
    let raf2 = 0;
    raf1 = window.requestAnimationFrame(() => {
      raf2 = window.requestAnimationFrame(() => {
        setExitingVisible(false);
      });
    });

    const unmountTimer = window.setTimeout(() => {
      setPrevSlide(null);
    }, 700);

    return () => {
      window.cancelAnimationFrame(raf1);
      window.cancelAnimationFrame(raf2);
      window.clearTimeout(unmountTimer);
    };
  }, [currentSlide, prevSlide]);

  const activePalette = SILK_PALETTES[currentSlide] ?? SILK_PALETTES[0];
  const prevPalette = prevSlide !== null ? SILK_PALETTES[prevSlide] : null;

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      <SilkStack key={activePalette.id} palette={activePalette} className="z-0" opacity={1} />
      {prevPalette ? (
        <SilkStack
          key={prevPalette.id}
          palette={prevPalette}
          className="z-10"
          opacity={exitingVisible ? 1 : 0}
        />
      ) : null}
    </div>
  );
}
