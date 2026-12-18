import { useEffect, useState } from 'react';
import { AlertTriangle, Building2, CheckCircle2, Clock, PhoneCall, RefreshCw } from 'lucide-react';
import hospitalsData from '../../data/hospitals.json';
import { useStore } from '../../store/index.js';

const TOGGLE_ITEMS = [
  { key: 'icuBeds', label: 'ICU beds' },
  { key: 'ventilator', label: 'Ventilator' },
  { key: 'cathLab', label: 'Cath lab' },
  { key: 'ct', label: 'CT' },
  { key: 'neurosurgeonOnCall', label: 'Neurosurgeon on call' },
  { key: 'oNegBlood', label: 'O-negative blood' },
];

const DECLINE_REASONS = [
  'Cath lab / OT occupied',
  'No ICU bed available',
  'Specialist unavailable',
  'Equipment maintenance',
];

const STAGES = [
  { stage: 1, label: 'Heads-up' },
  { stage: 2, label: 'ATMIST' },
  { stage: 3, label: 'Updates' },
];

function formatCountdown(ageMin, elapsedSeconds) {
  if (ageMin === null || ageMin === undefined) {
    return { text: 'unconfirmed', isAmber: false, expired: true };
  }
  const totalSecondsLeft = Math.max(0, 240 * 60 - (ageMin * 60 + elapsedSeconds));
  if (totalSecondsLeft <= 0) {
    return { text: 'expired', isAmber: false, expired: true };
  }
  const minsLeft = Math.floor(totalSecondsLeft / 60);
  const secsLeft = totalSecondsLeft % 60;
  const hrs = Math.floor(minsLeft / 60);
  const remMins = minsLeft % 60;
  return {
    text: `${hrs}h ${String(remMins).padStart(2, '0')}m ${String(secsLeft).padStart(2, '0')}s left`,
    isAmber: minsLeft < 30,
    expired: false,
  };
}

export default function HospitalDashboard() {
  const hospitals = hospitalsData.hospitals || [];
  const readiness = useStore((s) => s.readiness);
  const emergency = useStore((s) => s.emergency);
  const ranking = useStore((s) => s.ranking);
  const alert = useStore((s) => s.alert);
  const dispatcherTakeover = useStore((s) => s.dispatcherTakeover);
  const setToggle = useStore((s) => s.setToggle);
  const renewBeacon = useStore((s) => s.renewBeacon);
  const hospitalRespond = useStore((s) => s.hospitalRespond);

  const [selectedId, setSelectedId] = useState('h_kurla_b');
  const [declineReason, setDeclineReason] = useState(DECLINE_REASONS[0]);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  // Tick 4-hour countdown every second
  useEffect(() => {
    const timer = setInterval(() => {
      setElapsedSeconds((s) => s + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const selectedHospital = hospitals.find((h) => h.id === selectedId) || hospitals[0];
  const rec = readiness[selectedId];
  const countdown = formatCountdown(rec?.lastConfirmedMinAgo, elapsedSeconds);
  const shatabdi = hospitals.find((h) => h.id === 'h_govandi_shatabdi');
  const shatabdiReadiness = readiness.h_govandi_shatabdi;

  const rankedForSelected = ranking.find((h) => h.hospitalId === selectedId);
  const eta = rankedForSelected?.etaP80 ?? emergency?.etaBaseP80?.[selectedId] ?? 24;

  const handleRenew = () => {
    renewBeacon(selectedId);
    setElapsedSeconds(0);
  };

  const handleToggle = (key, nextVal) => {
    setToggle(selectedId, key, nextVal);
    setElapsedSeconds(0);
  };

  const isAlertForThisHospital = alert.hospitalId === selectedId;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[#E8590C]">
            Hospital ED Operations
          </span>
          <h1 className="mt-1 font-display text-2xl font-bold text-[#171717]">
            Hospital Readiness &amp; Pre-Alert
          </h1>
          <p className="mt-1 text-sm text-[#65615B]">
            Keep the 6-toggle beacon fresh and respond to incoming ambulance pre-alerts.
          </p>
        </div>

        <div className="flex w-full min-w-0 items-center gap-2 rounded-2xl border border-[#DDD5CA] bg-[#FFFCF7] px-3.5 py-2 shadow-[0_6px_20px_rgba(23,23,23,0.04)] sm:w-auto sm:max-w-xs md:max-w-sm">
          <Building2 className="h-4 w-4 shrink-0 text-[#E8590C]" />
          <label htmlFor="hospital-picker" className="shrink-0 text-xs font-semibold text-[#65615B]">
            Viewing:
          </label>
          <select
            id="hospital-picker"
            value={selectedId}
            onChange={(e) => setSelectedId(e.target.value)}
            className="min-w-0 flex-1 truncate bg-transparent text-sm font-semibold text-[#171717] focus:outline-none"
          >
            {hospitals.map((h) => (
              <option key={h.id} value={h.id}>
                {h.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Incoming pre-alert card */}
      {isAlertForThisHospital && alert.status === 'sent' && (
        <section className="space-y-4 rounded-2xl border-2 border-[#B75B50] bg-[#FFFCF7] p-6 shadow-[0_6px_20px_rgba(23,23,23,0.04)]">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#B75B50]/15 text-[#B75B50]">
                <AlertTriangle className="h-4 w-4" />
              </span>
              <div>
                <p className="text-xs font-bold uppercase tracking-wide text-[#B75B50]">
                  Incoming pre-alert
                </p>
                <h2 className="font-display text-lg font-bold text-[#171717]">
                  {emergency?.conditionCode?.replace('_', ' ') || 'STEMI'} · Age 55–64 (sim)
                </h2>
              </div>
            </div>

            <div className="rounded-xl bg-[#EAE4DA]/65 px-3.5 py-2 text-right">
              <p className="text-xs text-[#65615B]">Estimated arrival</p>
              <p className="font-display text-base font-bold text-[#171717]">
                {Math.max(1, eta - 2)}–{eta + 2} min
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {STAGES.map((s) => {
              const lit = alert.stage >= s.stage;
              return (
                <span
                  key={s.stage}
                  className={`rounded-full px-3 py-1 text-xs font-semibold ${
                    lit
                      ? 'bg-[#E8590C] text-[#FFFCF7]'
                      : 'bg-[#EAE4DA] text-[#65615B]'
                  }`}
                >
                  {s.stage}. {s.label}
                </span>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={() => hospitalRespond('ready')}
              className="w-full rounded-xl bg-[#E8590C] px-6 py-3 text-sm font-semibold text-[#FFFCF7] shadow-sm transition hover:bg-[#C94C0B] sm:w-auto"
            >
              Ready
            </button>

            <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
              <select
                value={declineReason}
                onChange={(e) => setDeclineReason(e.target.value)}
                aria-label="Refusal reason"
                className="min-w-0 flex-1 rounded-xl border border-[#DDD5CA] bg-[#F6F1EA] px-3 py-2.5 text-xs text-[#171717] sm:flex-none"
              >
                {DECLINE_REASONS.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => hospitalRespond('cant_take', declineReason)}
                className="w-full rounded-xl bg-[#B75B50] px-6 py-3 text-sm font-semibold text-[#FFFCF7] shadow-sm transition hover:opacity-90 sm:w-auto"
              >
                Can&apos;t take
              </button>
            </div>
          </div>
        </section>
      )}

      {isAlertForThisHospital && alert.status === 'accepted' && (
        <div className="flex items-center gap-2.5 rounded-2xl border border-[#71836A]/40 bg-[#71836A]/10 p-4 text-sm font-medium text-[#71836A]">
          <CheckCircle2 className="h-5 w-5" />
          Pre-alert accepted — ED team notified for incoming ambulance.
        </div>
      )}

      {isAlertForThisHospital && alert.status === 'declined' && (
        <div className="flex items-center gap-2.5 rounded-2xl border border-[#B75B50]/40 bg-[#B75B50]/10 p-4 text-sm font-medium text-[#B75B50]">
          <AlertTriangle className="h-5 w-5" />
          Marked &quot;Can&apos;t take&quot; ({alert.reason}). Crew screen prompted to switch to Plan B.
        </div>
      )}

      {isAlertForThisHospital && alert.status === 'silent' && (
        <div className="flex items-center gap-2.5 rounded-2xl border border-[#C18A45]/45 bg-[#C18A45]/10 p-4 text-sm font-medium text-[#171717]">
          <PhoneCall className="h-5 w-5 text-[#C18A45]" />
          No reply: simulated IVR call triggered. The ambulance keeps moving.
        </div>
      )}

      {dispatcherTakeover?.active && (
        <div className="flex items-center gap-2.5 rounded-2xl border border-[#DDD5CA] bg-[#EAE4DA] p-4 text-sm font-medium text-[#171717]">
          <CheckCircle2 className="h-5 w-5 text-[#E8590C]" />
          Dispatcher takeover active ({dispatcherTakeover.by}) for this incident.
        </div>
      )}

      {/* 6-toggle readiness beacon */}
      <section className="space-y-5 rounded-2xl border border-[#DDD5CA] bg-[#FFFCF7] p-6 shadow-[0_6px_20px_rgba(23,23,23,0.04)]">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-lg font-bold text-[#171717]">
              Readiness Beacon — {selectedHospital?.name}
            </h2>
            <div className="mt-1 flex flex-wrap items-center gap-3 text-xs">
              <span className="inline-flex items-center gap-1 text-[#65615B]">
                <Clock className="h-3.5 w-3.5 text-[#E8590C]" />
                {rec?.lastConfirmedMinAgo === null || rec?.lastConfirmedMinAgo === undefined
                  ? 'Never confirmed'
                  : `Last confirmed ${rec.lastConfirmedMinAgo} min ago`}
              </span>
              <span
                className={`rounded-full px-2.5 py-0.5 font-semibold ${
                  countdown.isAmber
                    ? 'bg-[#C18A45]/15 text-[#C18A45]'
                    : countdown.expired
                      ? 'bg-[#EAE4DA] text-[#65615B]'
                      : 'bg-[#F8E5D9] text-[#E8590C]'
                }`}
              >
                {countdown.text}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleRenew}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#E8590C] px-4 py-2.5 text-sm font-semibold text-[#FFFCF7] shadow-sm transition hover:bg-[#C94C0B] sm:w-auto"
          >
            <RefreshCw className="h-4 w-4" />
            Confirm all / Renew
          </button>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {TOGGLE_ITEMS.map(({ key, label }) => {
            const isOn = Boolean(rec?.toggles?.[key]);
            return (
              <button
                key={key}
                type="button"
                onClick={() => handleToggle(key, !isOn)}
                className={`flex items-center justify-between rounded-xl border p-4 text-left transition ${
                  isOn
                    ? 'border-[#71836A]/45 bg-[#71836A]/10'
                    : 'border-[#DDD5CA] bg-[#EAE4DA]/50 hover:bg-[#EAE4DA]'
                }`}
              >
                <div>
                  <p className="font-display text-sm font-semibold text-[#171717]">{label}</p>
                  <p className="mt-0.5 text-xs text-[#65615B]">
                    {rec?.lastConfirmedMinAgo === null || rec?.lastConfirmedMinAgo === undefined
                      ? 'unconfirmed'
                      : `${rec.lastConfirmedMinAgo} min ago`}
                  </p>
                </div>
                <span
                  className={`rounded-full px-3 py-1 text-xs font-bold ${
                    isOn
                      ? 'bg-[#71836A] text-[#FFFCF7]'
                      : 'bg-[#DDD5CA] text-[#65615B]'
                  }`}
                >
                  {isOn ? 'ON' : 'OFF'}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Why listed capacity lies card */}
      {shatabdi && (
        <section className="rounded-2xl border border-[#DDD5CA] bg-[#FFFCF7] p-5 shadow-[0_6px_20px_rgba(23,23,23,0.04)]">
          <p className="text-xs font-semibold uppercase tracking-wide text-[#E8590C]">
            Why listed capacity lies
          </p>
          <h3 className="mt-1 font-display text-base font-bold text-[#171717]">
            {shatabdi.name}
          </h3>
          <p className="mt-1 text-sm text-[#65615B]">
            Static registry lists{' '}
            <span className="font-semibold text-[#171717]">{shatabdi.listedIcuBeds} ICU beds</span>,
            but live beacon reports{' '}
            <span className="font-semibold text-[#171717]">
              ICU beds {shatabdiReadiness?.toggles?.icuBeds ? 'ON' : 'OFF'}
            </span>
            . Real fact: {shatabdi.realFact}.
          </p>
        </section>
      )}
    </div>
  );
}
