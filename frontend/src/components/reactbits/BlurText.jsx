import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

/**
 * React Bits-style BlurText editorial reveal.
 */
export default function BlurText({
  children,
  className = '',
  delay = 0,
  triggerOnScroll = true,
}) {
  const elRef = useRef(null);

  useEffect(() => {
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
    if (reduced || !elRef.current) return undefined;

    const ctx = gsap.context(() => {
      gsap.from(elRef.current, {
        opacity: 0,
        y: 18,
        filter: 'blur(8px)',
        duration: 0.7,
        delay,
        ease: 'power2.out',
        clearProps: 'transform,opacity,filter',
        ...(triggerOnScroll
          ? {
              scrollTrigger: {
                trigger: elRef.current,
                start: 'top 86%',
                once: true,
              },
            }
          : {}),
      });
    }, elRef);

    return () => ctx.revert();
  }, [delay, triggerOnScroll]);

  return (
    <div ref={elRef} className={className}>
      {children}
    </div>
  );
}
