import { useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';

gsap.registerPlugin(ScrollTrigger, useGSAP);

/**
 * React Bits-style AnimatedContent wrapper powered by GSAP.
 * Supports both standalone ScrollTrigger entrance and controlled timeline targets.
 */
export default function AnimatedContent({
  children,
  distance = 36,
  direction = 'vertical',
  reverse = false,
  duration = 0.7,
  ease = 'power3.out',
  initialOpacity = 0,
  animateOpacity = true,
  scale = 1,
  delay = 0,
  triggerOnScroll = true,
  className = '',
  innerClassName = '',
}) {
  const containerRef = useRef(null);

  useGSAP(
    () => {
      const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
      const el = containerRef.current;
      if (reduced || !el || !triggerOnScroll) return;

      const axis = direction === 'horizontal' ? 'x' : 'y';
      const offset = reverse ? -distance : distance;

      gsap.from(el, {
        [axis]: offset,
        opacity: animateOpacity ? initialOpacity : 1,
        scale,
        duration,
        delay,
        ease,
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: el,
          start: 'top 86%',
          once: true,
        },
      });
    },
    { scope: containerRef, dependencies: [distance, direction, reverse, duration, ease, delay, triggerOnScroll] }
  );

  return (
    <div ref={containerRef} className={className}>
      {innerClassName ? <div className={innerClassName}>{children}</div> : children}
    </div>
  );
}
