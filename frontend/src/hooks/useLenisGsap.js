import { useEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);

/**
 * Global Lenis smooth-scrolling synchronized with GSAP ScrollTrigger.
 */
export function useLenisGsap(rootRef, heroScrollRef) {
  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;

    if (prefersReducedMotion) return undefined;

    const lenis = new Lenis({
      duration: 1.05,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.15,
    });

    window.__ghLenis = lenis;
    lenis.on('scroll', ScrollTrigger.update);

    const rafCallback = (time) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(rafCallback);
    gsap.ticker.lagSmoothing(0);

    const handleLoadRefresh = () => {
      ScrollTrigger.refresh();
    };
    window.addEventListener('load', handleLoadRefresh);
    document.fonts?.ready?.then(() => {
      ScrollTrigger.refresh();
    });

    return () => {
      window.removeEventListener('load', handleLoadRefresh);
      if (window.__ghLenis === lenis) {
        delete window.__ghLenis;
      }
      gsap.ticker.remove(rafCallback);
      lenis.destroy();
    };
  }, []);

  useEffect(() => {
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
    if (reduced) return undefined;

    const ctx = gsap.context(() => {

      // Scroll progress tracker for subtle 3D light-daylight camera parallax
      ScrollTrigger.create({
        trigger: '.gh-hero-section',
        start: 'top top',
        end: 'bottom top',
        scrub: true,
        onUpdate: (self) => {
          if (heroScrollRef) {
            heroScrollRef.current = self.progress;
          }
        },
      });

      // Hero staggered secondary content entrance
      gsap.from('.gh-hero-fade', {
        y: 18,
        opacity: 0,
        duration: 0.7,
        stagger: 0.09,
        delay: 0.18,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      });

      // Clip-path editorial photo reveals
      gsap.utils.toArray('.gh-clip-reveal').forEach((el) => {
        gsap.from(el, {
          clipPath: 'inset(10% 0% 10% 0% round 16px)',
          opacity: 0.2,
          duration: 0.9,
          ease: 'power3.out',
          clearProps: 'clipPath,opacity',
          scrollTrigger: {
            trigger: el,
            start: 'top 82%',
            once: true,
          },
        });
      });

      // Subtle photo parallax inside sections
      gsap.utils.toArray('.gh-parallax-img').forEach((el) => {
        gsap.fromTo(
          el,
          { yPercent: -5 },
          {
            yPercent: 5,
            ease: 'none',
            scrollTrigger: {
              trigger: el.parentElement || el,
              start: 'top bottom',
              end: 'bottom top',
              scrub: true,
            },
          }
        );
      });

      // Staggered editorial blocks
      gsap.utils.toArray('.gh-stagger-group').forEach((group) => {
        const items = group.querySelectorAll('.gh-stagger-item');
        if (!items.length) return;
        gsap.from(items, {
          y: 24,
          opacity: 0,
          duration: 0.65,
          stagger: 0.12,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: group,
            start: 'top 82%',
            once: true,
          },
        });
      });

      // Horizontal progress line draw
      gsap.utils.toArray('.gh-draw-line').forEach((line) => {
        gsap.from(line, {
          scaleX: 0,
          transformOrigin: 'left center',
          duration: 0.9,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: line,
            start: 'top 84%',
            once: true,
          },
        });
      });
    }, rootRef);

    return () => ctx.revert();
  }, [rootRef, heroScrollRef]);
}
