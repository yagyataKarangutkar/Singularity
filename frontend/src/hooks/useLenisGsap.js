import { useEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);

/**
 * Synchronizes Lenis smooth scrolling with GSAP ScrollTrigger and provides
 * clean teardown on unmount / StrictMode double-mount.
 */
export function useLenisGsap(rootRef, heroScrollRef) {
  useEffect(() => {
    const rootEl = rootRef?.current;
    if (!rootEl) return undefined;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;

    let lenis = null;
    let rafCallback = null;

    if (!prefersReducedMotion) {
      lenis = new Lenis({
        duration: 1.05,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
        touchMultiplier: 1.2,
      });

      lenis.on('scroll', ScrollTrigger.update);

      rafCallback = (time) => {
        lenis.raf(time * 1000);
      };
      gsap.ticker.add(rafCallback);
      gsap.ticker.lagSmoothing(0);
    }

    const ctx = gsap.context(() => {
      if (prefersReducedMotion) return;

      // Hero staggered entrance
      gsap.from('.gh-hero-stagger', {
        y: 22,
        opacity: 0,
        duration: 0.75,
        stagger: 0.1,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      });

      // Gentle 3D camera parallax while scrolling out of hero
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

      // Generic section reveals
      gsap.utils.toArray('.gh-reveal').forEach((el) => {
        gsap.from(el, {
          y: 26,
          opacity: 0,
          duration: 0.65,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: el,
            start: 'top 84%',
            once: true,
          },
        });
      });

      // How it works connecting progress line + 3 steps
      gsap.from('.gh-step-line', {
        scaleX: 0,
        transformOrigin: 'left center',
        duration: 0.85,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: '.gh-steps-wrap',
          start: 'top 80%',
          once: true,
        },
      });

      gsap.from('.gh-step-item', {
        y: 20,
        opacity: 0,
        duration: 0.55,
        stagger: 0.15,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: '.gh-steps-wrap',
          start: 'top 80%',
          once: true,
        },
      });

      // Staggered feature items
      gsap.from('.gh-feature-item', {
        y: 20,
        opacity: 0,
        duration: 0.55,
        stagger: 0.1,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: '.gh-features-grid',
          start: 'top 82%',
          once: true,
        },
      });
    }, rootEl);

    return () => {
      ctx.revert();
      if (rafCallback) {
        gsap.ticker.remove(rafCallback);
      }
      if (lenis) {
        lenis.destroy();
      }
    };
  }, [rootRef, heroScrollRef]);
}
