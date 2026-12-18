import { useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';

gsap.registerPlugin(ScrollTrigger, useGSAP);

/**
 * React Bits-style editorial word-by-word masked text reveal powered by GSAP.
 */
export default function SplitText({
  text,
  highlightWord = '',
  highlightClassName = 'text-[#E8590C]',
  className = '',
  delay = 0,
  stagger = 0.055,
  triggerOnScroll = false,
}) {
  const containerRef = useRef(null);

  useGSAP(
    () => {
      const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
      if (reduced) return;

      const words = containerRef.current?.querySelectorAll('.rb-split-word');
      if (!words?.length) return;

      gsap.from(words, {
        yPercent: 110,
        opacity: 0,
        duration: 0.75,
        stagger,
        delay,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        ...(triggerOnScroll
          ? {
              scrollTrigger: {
                trigger: containerRef.current,
                start: 'top 85%',
                once: true,
              },
            }
          : {}),
      });
    },
    { scope: containerRef }
  );

  const lines = String(text).split('\n');

  return (
    <span ref={containerRef} className={`inline-block ${className}`}>
      {lines.map((line, lineIdx) => (
        <span key={lineIdx} className="block">
          {line.split(' ').map((word, wordIdx) => {
            const clean = word.replace(/[^a-zA-Z0-9]/g, '');
            const isHighlighted =
              highlightWord && clean.toLowerCase() === highlightWord.toLowerCase();
            return (
              <span
                key={`${lineIdx}-${wordIdx}`}
                className="inline-block overflow-hidden align-bottom"
              >
                <span
                  className={`rb-split-word inline-block ${
                    isHighlighted ? highlightClassName : ''
                  }`}
                >
                  {word}
                  {wordIdx < line.split(' ').length - 1 ? '\u00A0' : ''}
                </span>
              </span>
            );
          })}
        </span>
      ))}
    </span>
  );
}
