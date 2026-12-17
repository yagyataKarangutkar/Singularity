export default function Button({
  children,
  variant = 'teal',
  type = 'button',
  className = '',
  ...props
}) {
  const variants = {
    teal: 'bg-teal text-navy hover:opacity-90 focus-visible:ring-teal/50',
    brand: 'bg-brand text-white hover:opacity-90 focus-visible:ring-brand/50',
    outline: 'border border-navy/15 bg-white text-navy hover:bg-soft focus-visible:ring-brand/40',
    alert: 'bg-alert text-white hover:opacity-90 focus-visible:ring-alert/50',
    ghost: 'bg-transparent text-navy/80 hover:bg-soft focus-visible:ring-brand/40',
  };

  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 disabled:opacity-50 ${
        variants[variant] || variants.teal
      } ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
