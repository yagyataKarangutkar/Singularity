import { useRef } from 'react';

/**
 * React Bits-style subtle magnetic micro-interaction for primary CTAs.
 */
export default function MagneticButton({
  children,
  className = '',
  strength = 0.22,
  as: Component = 'button',
  ...props
}) {
  const ref = useRef(null);

  const handleMove = (e) => {
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
    const coarse = window.matchMedia?.('(pointer: coarse)')?.matches;
    if (reduced || coarse || !ref.current) return;

    const rect = ref.current.getBoundingClientRect();
    const dx = (e.clientX - (rect.left + rect.width / 2)) * strength;
    const dy = (e.clientY - (rect.top + rect.height / 2)) * strength;
    ref.current.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
  };

  const handleLeave = () => {
    if (ref.current) {
      ref.current.style.transform = 'translate3d(0, 0, 0)';
    }
  };

  return (
    <Component
      ref={ref}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      className={`transition-transform duration-300 ease-out ${className}`}
      {...props}
    >
      {children}
    </Component>
  );
}
