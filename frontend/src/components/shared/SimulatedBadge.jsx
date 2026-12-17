export default function SimulatedBadge({ className = '' }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border border-brand/25 bg-brand/10 px-3 py-1 text-xs font-medium text-brand ${className}`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-brand" />
      Simulated data
    </span>
  );
}
