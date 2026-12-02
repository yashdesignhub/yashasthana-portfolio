import { useEffect, useRef } from 'react';

const HERO_PHRASES = ['Yash Asthana', 'Product Designer', 'My Portfolio'];
const MORPH_TIME = 1.0;
const COOLDOWN_TIME = 0.85;

interface MorphingHeroTextProps {
  active?: boolean;
}

export function MorphingHeroText({ active = true }: MorphingHeroTextProps) {
  const text1Ref = useRef<HTMLSpanElement | null>(null);
  const text2Ref = useRef<HTMLSpanElement | null>(null);

  useEffect(() => {
    const el1 = text1Ref.current;
    const el2 = text2Ref.current;
    if (!el1 || !el2) return;

    let textIndex = 0;
    let morph = 0;
    let cooldown = COOLDOWN_TIME;
    let lastTime = performance.now();
    let rafId = 0;

    const setPhrasePair = (idx: number) => {
      el1.textContent = HERO_PHRASES[idx % HERO_PHRASES.length];
      el2.textContent = HERO_PHRASES[(idx + 1) % HERO_PHRASES.length];
    };

    const applyCooldown = () => {
      el1.style.filter = '';
      el1.style.opacity = '1';
      el2.style.filter = '';
      el2.style.opacity = '0';
    };

    setPhrasePair(textIndex);
    applyCooldown();

    if (!active) return;

    const applyMorph = (fraction: number) => {
      const safeFraction = Math.max(0.0001, Math.min(0.9999, fraction));
      const inv = 1 - safeFraction;

      const blur2 = Math.min(8 / safeFraction - 8, 100);
      el2.style.filter = `blur(${blur2.toFixed(2)}px)`;
      el2.style.opacity = `${Math.pow(safeFraction, 0.4).toFixed(3)}`;

      const blur1 = Math.min(8 / inv - 8, 100);
      el1.style.filter = `blur(${blur1.toFixed(2)}px)`;
      el1.style.opacity = `${Math.pow(inv, 0.4).toFixed(3)}`;
    };

    const tick = (now: number) => {
      const dt = Math.min(0.1, (now - lastTime) / 1000);
      lastTime = now;

      if (cooldown > 0) {
        cooldown -= dt;
        if (cooldown <= 0) {
          morph = 0;
        } else {
          applyCooldown();
        }
      } else {
        morph += dt;
        const fraction = morph / MORPH_TIME;
        if (fraction >= 1) {
          textIndex = (textIndex + 1) % HERO_PHRASES.length;
          setPhrasePair(textIndex);
          cooldown = COOLDOWN_TIME;
          morph = 0;
          applyCooldown();
        } else {
          applyMorph(fraction);
        }
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [active]);

  return (
    <>
      <svg className="xp-morph-svg" aria-hidden="true">
        <defs>
          <filter id="xp-gooey-threshold" colorInterpolationFilters="sRGB">
            <feColorMatrix
              in="SourceGraphic"
              type="matrix"
              values="1 0 0 0 0
                      0 1 0 0 0
                      0 0 1 0 0
                      0 0 0 255 -140"
            />
          </filter>
        </defs>
      </svg>

      <h1 className="xp-hero__morph-stage" aria-label="Yash Asthana, Product Designer, My Portfolio">
        <span ref={text1Ref} className="xp-hero__morph-text">
          Yash Asthana
        </span>
        <span ref={text2Ref} className="xp-hero__morph-text" aria-hidden="true">
          Product Designer
        </span>
      </h1>
    </>
  );
}
