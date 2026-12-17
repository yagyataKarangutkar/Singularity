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
        <h1 className="font-display text-2xl font-bold text-navy">
          <span className="relative inline-block">
            <span className="absolute -left-1.5 top-1 h-2.5 w-2.5 rounded-full bg-alert/30" />
            <span className="relative">New</span>
          </span>{' '}
          Emergency
        </h1>
        <p className="mt-1 text-sm text-navy/70">
          Pick a quick-start demo scenario or enter patient details to rank hospitals by expected time to treatment.
        </p>
      </div>

      {/* Quick-start scenario cards */}
      <section className="space-y-3">
        <h2 className="font-display text-sm font-semibold uppercase tracking-wide text-navy/60">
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
                className={`text-left rounded-xl2 bg-white p-4 shadow-card transition hover:-translate-y-0.5 focus:outline-none focus:ring-2 focus:ring-brand/40 ${
                  isDemo ? 'ring-2 ring-brand bg-brand/[0.03]' : 'border border-navy/10'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full bg-soft px-2.5 py-0.5 text-xs font-semibold text-brand">
                    {scenario.conditionCode.replace('_', ' ')}
                  </span>
                  {isDemo && (
                    <span className="rounded-full bg-brand px-2.5 py-0.5 text-xs font-semibold text-white">
                      Demo scenario
                    </span>
                  )}
                </div>
                <p className="mt-3 font-display text-base font-semibold text-navy">
                  {scenario.title}
                </p>
                <p className="mt-1 text-xs text-navy/60">
                  Tap to run ranking →
                </p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Custom emergency form */}
      <form
        onSubmit={handleSubmit}
        className="rounded-xl2 bg-white p-6 shadow-card space-y-5"
      >
        <h2 className="font-display text-lg font-semibold text-navy">
          Patient &amp; dispatch details
        </h2>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wide text-navy/60">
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
                      ? 'border-brand bg-brand/5 ring-1 ring-brand'
                      : 'border-navy/15 bg-white hover:bg-soft'
                  }`}
                >
                  <div className="flex items-center gap-2 font-display text-sm font-semibold text-navy">
                    <Activity className="h-4 w-4 text-brand" />
                    {cond.label}
                  </div>
                  <p className="mt-1 text-xs text-navy/60">{cond.detail}</p>
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="location-input"
              className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-navy/60"
            >
              <MapPin className="h-3.5 w-3.5 text-brand" />
              Pickup location
            </label>
            <input
              id="location-input"
              type="text"
              value={locationLabel}
              onChange={(e) => setLocationLabel(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-navy/15 bg-soft/60 px-3.5 py-2.5 text-sm text-navy focus:border-brand focus:bg-white focus:outline-none"
              placeholder="e.g. Kurla (W)"
            />
            <p className="mt-1 text-[11px] text-navy/55">
              Supported zones: {SUPPORTED_LOCATIONS.join(', ')}
            </p>
          </div>

          <div>
            <label
              htmlFor="hour-input"
              className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-navy/60"
            >
              <Clock className="h-3.5 w-3.5 text-brand" />
              Time of day (hour 0–23)
            </label>
            <input
              id="hour-input"
              type="number"
              min={0}
              max={23}
              value={hour}
              onChange={(e) => setHour(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-navy/15 bg-soft/60 px-3.5 py-2.5 text-sm text-navy focus:border-brand focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-6 pt-1">
          <label className="inline-flex cursor-pointer items-center gap-2.5 text-sm text-navy">
            <input
              type="checkbox"
              checked={monsoon}
              onChange={(e) => setMonsoon(e.target.checked)}
              className="h-4 w-4 rounded border-navy/30 text-brand focus:ring-brand"
            />
            <CloudRain className="h-4 w-4 text-brand" />
            Monsoon flood delays active
          </label>

          <label className="inline-flex cursor-pointer items-center gap-2.5 text-sm text-navy">
            <input
              type="checkbox"
              checked={unstable}
              onChange={(e) => setUnstable(e.target.checked)}
              className="h-4 w-4 rounded border-navy/30 text-brand focus:ring-brand"
            />
            <AlertTriangle className="h-4 w-4 text-brand" />
            Patient unstable (route to nearest stabilise-capable hospital)
          </label>
        </div>

        {formError && (
          <div
            role="alert"
            className="rounded-xl border border-alert/40 bg-alert/10 px-4 py-3 text-xs font-medium text-alert"
          >
            {formError}
          </div>
        )}

        <div className="pt-2">
          <button
            type="submit"
            className="rounded-xl bg-teal px-6 py-3 text-sm font-semibold text-navy shadow-sm transition hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-teal/50"
          >
            Find hospital
          </button>
        </div>
      </form>
    </div>
  );
}
