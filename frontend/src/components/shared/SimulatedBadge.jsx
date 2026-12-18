export default function SimulatedBadge({ variant = 'light', className = '' }) {
  const tone =
    variant === 'dark'
      ? 'border-[#3A3833] bg-[#292825] text-[#FFFCF7]'
      : 'border-[#DDD5CA] bg-[#EAE4DA] text-[#171717]';

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium ${tone} ${className}`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-[#E8590C]" />
      Simulated data
    </span>
  );
}
