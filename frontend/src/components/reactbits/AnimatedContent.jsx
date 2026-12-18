import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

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

  useEffect(() => {
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
    const el = containerRef.current;
    if (reduced || !el || !triggerOnScroll) return undefined;

    const ctx = gsap.context(() => {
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
    }, containerRef);

    return () => ctx.revert();
  }, [animateOpacity, delay, direction, distance, duration, ease, initialOpacity, reverse, scale, triggerOnScroll]);

  return (
    <div ref={containerRef} className={className}>
      {innerClassName ? <div className={innerClassName}>{children}</div> : children}
    </div>
  );
}
