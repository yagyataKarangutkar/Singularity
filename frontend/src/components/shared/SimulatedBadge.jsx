export default function SimulatedBadge({ className = '' }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border border-[#DDD5CA] bg-[#EAE4DA] px-3 py-1 text-xs font-medium text-[#171717] ${className}`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-[#E8590C]" />
      Simulated data
    </span>
  );
}
