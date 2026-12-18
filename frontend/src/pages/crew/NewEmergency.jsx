import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Activity, CloudRain, MapPin, Clock, AlertTriangle } from 'lucide-react';
import scenariosData from '../../data/scenarios.json';
import { useStore } from '../../store/index.js';
import { SUPPORTED_LOCATIONS, buildCustomEmergency } from '../../utils/emergencyBuilder.js';

const CONDITIONS = [
  { code: 'STEMI', label: 'Suspected STEMI', detail: 'Requires 24×7 cath lab' },
  { code: 'STROKE', label: 'Acute Stroke', detail: 'Requires CT + thrombolysis' },
  { code: 'HEAD_TRAUMA', label: 'Head Trauma', detail: 'Requires neurosurgery + OT' },
];

export default function NewEmergency() {
  const navigate = useNavigate();
  const setEmergency = useStore((s) => s.setEmergency);
  const scenarios = scenariosData.scenarios || [];

  const [conditionCode, setConditionCode] = useState('STEMI');
  const [locationLabel, setLocationLabel] = useState('Kurla (W)');
  const [hour, setHour] = useState(19);
  const [monsoon, setMonsoon] = useState(true);
  const [unstable, setUnstable] = useState(false);
  const [formError, setFormError] = useState(null);

  const handleQuickStart = (scenarioId) => {
    setFormError(null);
    setEmergency(scenarioId);
    navigate('/crew/recommendations');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const result = buildCustomEmergency({
      conditionCode,
      locationLabel,
      hour: Number(hour),
      monsoon,
      unstable,
    });

    if (result.error) {
      setFormError(result.error);
      return;
    }

    setFormError(null);
    setEmergency(result.scenario);
    navigate('/crew/recommendations');
  };

  return (
    <div className="space-y-6">
      <div>
        <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[#E8590C]">
          Crew Intake
        </span>
        <h1 className="mt-1 font-display text-2xl font-bold text-[#171717]">New Emergency</h1>
        <p className="mt-1 text-sm text-[#65615B]">
          Pick a quick-start demo scenario or enter patient details to rank hospitals by expected time to treatment.
        </p>
      </div>

      {/* Quick-start scenario cards */}
      <section className="space-y-3">
        <h2 className="font-display text-xs font-semibold uppercase tracking-[0.12em] text-[#858078]">
          Quick-start scenarios
        </h2>
        <div className="grid gap-4 md:grid-cols-3">
          {scenarios.map((scenario) => {
            const isDemo = scenario.id === 'kurla_stemi';
            return (
              <button
                key={scenario.id}
                type="button"
                onClick={() => handleQuickStart(scenario.id)}
                className={`rounded-2xl p-4 text-left shadow-[0_6px_20px_rgba(23,23,23,0.04)] transition hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8590C] ${
                  isDemo
                    ? 'border border-[#E8590C] bg-[#FFFCF7] ring-1 ring-[#E8590C]/35'
                    : 'border border-[#DDD5CA] bg-[#FFFCF7] hover:border-[#171717]/30'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full bg-[#EAE4DA] px-2.5 py-0.5 text-xs font-semibold text-[#E8590C]">
                    {scenario.conditionCode.replace('_', ' ')}
                  </span>
                  {isDemo && (
                    <span className="rounded-full bg-[#E8590C] px-2.5 py-0.5 text-xs font-semibold text-[#FFFCF7]">
                      Demo scenario
                    </span>
                  )}
                </div>
                <p className="mt-3 font-display text-base font-semibold text-[#171717]">
                  {scenario.title}
                </p>
                <p className="mt-1 text-xs text-[#65615B]">Tap to run ranking →</p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Custom emergency form */}
      <form
        onSubmit={handleSubmit}
        className="space-y-5 rounded-2xl border border-[#DDD5CA] bg-[#FFFCF7] p-6 shadow-[0_6px_20px_rgba(23,23,23,0.04)]"
      >
        <h2 className="font-display text-lg font-semibold text-[#171717]">
          Patient &amp; dispatch details
        </h2>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wide text-[#65615B]">
            Condition
          </label>
          <div className="mt-2 grid gap-3 sm:grid-cols-3">
            {CONDITIONS.map((cond) => {
              const selected = conditionCode === cond.code;
              return (
                <button
                  key={cond.code}
                  type="button"
                  onClick={() => setConditionCode(cond.code)}
                  className={`rounded-xl border p-3 text-left transition ${
                    selected
                      ? 'border-[#E8590C] bg-[#F8E5D9]/55 ring-1 ring-[#E8590C]'
                      : 'border-[#DDD5CA] bg-[#FFFCF7] hover:bg-[#EAE4DA]/50'
                  }`}
                >
                  <div className="flex items-center gap-2 font-display text-sm font-semibold text-[#171717]">
                    <Activity className="h-4 w-4 text-[#E8590C]" />
                    {cond.label}
                  </div>
                  <p className="mt-1 text-xs text-[#65615B]">{cond.detail}</p>
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="location-input"
              className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-[#65615B]"
            >
              <MapPin className="h-3.5 w-3.5 text-[#E8590C]" />
              Pickup location
            </label>
            <input
              id="location-input"
              type="text"
              value={locationLabel}
              onChange={(e) => setLocationLabel(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-[#DDD5CA] bg-[#F6F1EA] px-3.5 py-2.5 text-sm text-[#171717] focus:border-[#E8590C] focus:bg-[#FFFCF7] focus:outline-none"
              placeholder="e.g. Kurla (W)"
            />
            <p className="mt-1 text-[11px] text-[#858078]">
              Supported zones: {SUPPORTED_LOCATIONS.join(', ')}
            </p>
          </div>

          <div>
            <label
              htmlFor="hour-input"
              className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-[#65615B]"
            >
              <Clock className="h-3.5 w-3.5 text-[#E8590C]" />
              Time of day (hour 0–23)
            </label>
            <input
              id="hour-input"
              type="number"
              min={0}
              max={23}
              value={hour}
              onChange={(e) => setHour(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-[#DDD5CA] bg-[#F6F1EA] px-3.5 py-2.5 text-sm text-[#171717] focus:border-[#E8590C] focus:bg-[#FFFCF7] focus:outline-none"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-6 pt-1">
          <label className="inline-flex cursor-pointer items-center gap-2.5 text-sm text-[#171717]">
            <input
              type="checkbox"
              checked={monsoon}
              onChange={(e) => setMonsoon(e.target.checked)}
              className="h-4 w-4 rounded border-[#DDD5CA] accent-[#E8590C] focus:ring-[#E8590C]"
            />
            <CloudRain className="h-4 w-4 text-[#E8590C]" />
            Monsoon flood delays active
          </label>

          <label className="inline-flex cursor-pointer items-center gap-2.5 text-sm text-[#171717]">
            <input
              type="checkbox"
              checked={unstable}
              onChange={(e) => setUnstable(e.target.checked)}
              className="h-4 w-4 rounded border-[#DDD5CA] accent-[#E8590C] focus:ring-[#E8590C]"
            />
            <AlertTriangle className="h-4 w-4 text-[#C18A45]" />
            Patient unstable (route to nearest stabilise-capable hospital)
          </label>
        </div>

        {formError && (
          <div
            role="alert"
            className="rounded-xl border border-[#B75B50]/40 bg-[#B75B50]/10 px-4 py-3 text-xs font-medium text-[#B75B50]"
          >
            {formError}
          </div>
        )}

        <div className="pt-2">
          <button
            type="submit"
            className="w-full rounded-xl bg-[#E8590C] px-6 py-3 text-sm font-semibold text-[#FFFCF7] shadow-sm transition hover:bg-[#C94C0B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8590C]/40 sm:w-auto"
          >
            Find hospital
          </button>
        </div>
      </form>
    </div>
  );
}
