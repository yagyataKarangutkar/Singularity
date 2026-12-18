export default function ConfidenceBar({ confidence = 0, state = 'unconfirmed', ageMin = null }) {
  const pct = Math.max(0, Math.min(100, Math.round(confidence * 100)));
  const isStale = state === 'stale';
  const isUnconfirmed = state === 'unconfirmed';

  const barColor = isStale
    ? 'bg-[#C18A45]'
    : isUnconfirmed
      ? 'bg-[#858078]/45'
      : 'bg-[#E8590C]';

  const ageLabel =
    ageMin === null || ageMin === undefined
      ? 'never confirmed'
      : `last confirmed ${ageMin} min ago`;

  return (
    <div className="space-y-1.5">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="text-[#65615B]">{ageLabel}</span>
        <div className="flex items-center gap-1.5">
          {isStale && (
            <span className="rounded-full bg-[#C18A45]/15 px-2 py-0.5 font-medium text-[#C18A45]">
              outdated
            </span>
          )}
          {isUnconfirmed && (
            <span className="rounded-full bg-[#EAE4DA] px-2 py-0.5 font-medium text-[#65615B]">
              unconfirmed
            </span>
          )}
          <span className="font-medium text-[#171717]">{pct}% confidence</span>
        </div>
      </div>

      <div className="h-2 w-full overflow-hidden rounded-full bg-[#EAE4DA]">
        <div
          className={`h-full rounded-full transition-all duration-300 ${barColor}`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
