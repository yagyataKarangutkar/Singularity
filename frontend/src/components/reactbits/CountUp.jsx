import { useEffect, useRef, useState } from 'react';

/**
 * React Bits-style scroll-triggered numerical CountUp with decimal precision.
 */
export default function CountUp({
  from = 0,
  to,
  decimals = 0,
  duration = 1100,
  prefix = '',
  suffix = '',
  className = '',
}) {
  const ref = useRef(null);
  const [value, setValue] = useState(from);
  const hasRun = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;

    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
    if (reduced) {
      setValue(to);
      return undefined;
    }

    const runAnimation = () => {
      if (hasRun.current) return;
      hasRun.current = true;
      const start = performance.now();

      const step = (now) => {
        const t = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - t, 3);
        const current = from + (to - from) * eased;
        setValue(current);
        if (t < 1) {
          requestAnimationFrame(step);
        } else {
          setValue(to);
        }
      };

      requestAnimationFrame(step);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          runAnimation();
          observer.disconnect();
        }
      },
      { threshold: 0.3 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [from, to, duration]);

  const formatted = decimals > 0 ? Number(value).toFixed(decimals) : Math.round(value);

  return (
    <span ref={ref} className={className}>
      {prefix}
      {formatted}
      {suffix}
    </span>
  );
}
