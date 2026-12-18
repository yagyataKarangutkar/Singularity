export default function Button({
  children,
  variant = 'primary',
  type = 'button',
  className = '',
  ...props
}) {
  const variants = {
    primary:
      'bg-[#E8590C] text-[#FFFCF7] hover:-translate-y-0.5 hover:bg-[#C94C0B] active:translate-y-0 focus-visible:ring-[#E8590C]/40',
    secondary:
      'border border-[#DDD5CA] bg-[#FFFCF7] text-[#171717] hover:bg-[#EAE4DA] focus-visible:ring-[#171717]/25',
    dark:
      'bg-[#171717] text-[#FFFCF7] hover:-translate-y-0.5 hover:bg-[#292825] active:translate-y-0 focus-visible:ring-[#171717]/40',
    danger:
      'bg-[#B75B50] text-[#FFFCF7] hover:opacity-90 focus-visible:ring-[#B75B50]/40',
    outline:
      'border border-[#DDD5CA] bg-transparent text-[#171717] hover:bg-[#EAE4DA]/70 focus-visible:ring-[#171717]/25',
    ghost:
      'bg-transparent text-[#65615B] hover:bg-[#EAE4DA] hover:text-[#171717] focus-visible:ring-[#171717]/20',
  };

  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 disabled:pointer-events-none disabled:opacity-50 ${
        variants[variant] || variants.primary
      } ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
