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
          <h1 className="font-display text-2xl font-bold text-navy">
            <span className="relative inline-block">
              <span className="absolute -left-1.5 top-1 h-2.5 w-2.5 rounded-full bg-alert/30" />
              <span className="relative">Hospital</span>
            </span>{' '}
            Readiness &amp; Pre-Alert
          </h1>
          <p className="mt-1 text-sm text-navy/70">
            Keep the 6-toggle beacon fresh and respond to incoming ambulance pre-alerts.
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-xl2 bg-white px-3.5 py-2 shadow-card">
          <Building2 className="h-4 w-4 text-brand" />
          <label htmlFor="hospital-picker" className="text-xs font-semibold text-navy/60">
            Viewing:
          </label>
          <select
            id="hospital-picker"
            value={selectedId}
            onChange={(e) => setSelectedId(e.target.value)}
            className="bg-transparent text-sm font-semibold text-navy focus:outline-none"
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
        <section className="rounded-xl2 border-2 border-alert bg-white p-6 shadow-card space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-alert/15 text-alert">
                <AlertTriangle className="h-4 w-4" />
              </span>
              <div>
                <p className="text-xs font-bold uppercase tracking-wide text-alert">
                  Incoming pre-alert
                </p>
                <h2 className="font-display text-lg font-bold text-navy">
                  {emergency?.conditionCode?.replace('_', ' ') || 'STEMI'} · Age 55–64 (sim)
                </h2>
              </div>
            </div>

            <div className="rounded-xl bg-soft px-3.5 py-2 text-right">
              <p className="text-xs text-navy/60">Estimated arrival</p>
              <p className="font-display text-base font-bold text-navy">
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
                    lit ? 'bg-brand text-white' : 'bg-soft text-navy/50'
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
              className="rounded-xl bg-teal px-6 py-3 text-sm font-semibold text-navy shadow-sm transition hover:opacity-90"
            >
              Ready
            </button>

            <div className="flex flex-wrap items-center gap-2">
              <select
                value={declineReason}
                onChange={(e) => setDeclineReason(e.target.value)}
                aria-label="Refusal reason"
                className="rounded-xl border border-navy/15 bg-soft px-3 py-2.5 text-xs text-navy"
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
                className="rounded-xl bg-alert px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:opacity-90"
              >
                Can&apos;t take
              </button>
            </div>
          </div>
        </section>
      )}

      {isAlertForThisHospital && alert.status === 'accepted' && (
        <div className="flex items-center gap-2.5 rounded-xl2 border border-ok/30 bg-ok/10 p-4 text-sm font-medium text-ok">
          <CheckCircle2 className="h-5 w-5" />
          Pre-alert accepted — ED team notified for incoming ambulance.
        </div>
      )}

      {isAlertForThisHospital && alert.status === 'declined' && (
        <div className="flex items-center gap-2.5 rounded-xl2 border border-alert/40 bg-alert/10 p-4 text-sm font-medium text-alert">
          <AlertTriangle className="h-5 w-5" />
          Marked &quot;Can&apos;t take&quot; ({alert.reason}). Crew screen prompted to switch to Plan B.
        </div>
      )}

      {isAlertForThisHospital && alert.status === 'silent' && (
        <div className="flex items-center gap-2.5 rounded-xl2 border border-brand/30 bg-brand/10 p-4 text-sm font-medium text-navy">
          <PhoneCall className="h-5 w-5 text-brand" />
          No reply: simulated IVR call triggered. The ambulance keeps moving.
        </div>
      )}

      {dispatcherTakeover?.active && (
        <div className="flex items-center gap-2.5 rounded-xl2 border border-brand/30 bg-soft p-4 text-sm font-medium text-navy">
          <CheckCircle2 className="h-5 w-5 text-brand" />
          Dispatcher takeover active ({dispatcherTakeover.by}) for this incident.
        </div>
      )}

      {/* 6-toggle readiness beacon */}
      <section className="rounded-xl2 bg-white p-6 shadow-card space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-lg font-bold text-navy">
              Readiness Beacon — {selectedHospital?.name}
            </h2>
            <div className="mt-1 flex flex-wrap items-center gap-3 text-xs">
              <span className="inline-flex items-center gap-1 text-navy/70">
                <Clock className="h-3.5 w-3.5 text-brand" />
                {rec?.lastConfirmedMinAgo === null || rec?.lastConfirmedMinAgo === undefined
                  ? 'Never confirmed'
                  : `Last confirmed ${rec.lastConfirmedMinAgo} min ago`}
              </span>
              <span
                className={`rounded-full px-2.5 py-0.5 font-semibold ${
                  countdown.isAmber
                    ? 'bg-stale/15 text-stale'
                    : countdown.expired
                      ? 'bg-navy/10 text-navy/60'
                      : 'bg-brand/10 text-brand'
                }`}
              >
                {countdown.text}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleRenew}
            className="inline-flex items-center gap-2 rounded-xl bg-teal px-4 py-2.5 text-sm font-semibold text-navy shadow-sm transition hover:opacity-90"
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
                    ? 'border-ok/30 bg-ok/5'
                    : 'border-navy/15 bg-soft/60 hover:bg-soft'
                }`}
              >
                <div>
                  <p className="font-display text-sm font-semibold text-navy">{label}</p>
                  <p className="mt-0.5 text-xs text-navy/60">
                    {rec?.lastConfirmedMinAgo === null || rec?.lastConfirmedMinAgo === undefined
                      ? 'unconfirmed'
                      : `${rec.lastConfirmedMinAgo} min ago`}
                  </p>
                </div>
                <span
                  className={`rounded-full px-3 py-1 text-xs font-bold ${
                    isOn ? 'bg-ok text-white' : 'bg-navy/15 text-navy/70'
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
        <section className="rounded-xl2 border border-navy/10 bg-white p-5 shadow-card">
          <p className="text-xs font-semibold uppercase tracking-wide text-brand">
            Why listed capacity lies
          </p>
          <h3 className="mt-1 font-display text-base font-bold text-navy">
            {shatabdi.name}
          </h3>
          <p className="mt-1 text-sm text-navy/75">
            Static registry lists <span className="font-semibold">{shatabdi.listedIcuBeds} ICU beds</span>,
            but live beacon reports{' '}
            <span className="font-semibold">
              ICU beds {shatabdiReadiness?.toggles?.icuBeds ? 'ON' : 'OFF'}
            </span>
            . Real fact: {shatabdi.realFact}.
          </p>
        </section>
      )}
    </div>
  );
}
