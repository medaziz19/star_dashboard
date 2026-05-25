import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import { motion } from 'framer-motion';
import { ArcElement, Chart as ChartJS, Legend, Tooltip } from 'chart.js';
import { Doughnut } from 'react-chartjs-2';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Globe2,
  Radar,
} from 'lucide-react';
import { Component as InteractiveGlobe } from '@/components/ui/interactive-globe';
import { claimsService } from '../services/claimsService';
import type { ClaimItem, ClaimVerificationCheck, ClaimVerificationPayload } from '../types/api';

ChartJS.register(ArcElement, Tooltip, Legend);

const cardClass = 'rounded-[28px] border border-sky-400/10 bg-slate-950/70 shadow-[0_24px_70px_rgba(0,0,0,0.35)] backdrop-blur-2xl';
const inputClass =
  'w-full rounded-2xl border border-slate-700/60 bg-[#021224] px-3 py-3 text-sm text-slate-100 outline-none transition placeholder:text-slate-500 focus:border-sky-300/40';
const checkboxClass = 'h-4 w-4 rounded border-slate-600 bg-transparent accent-lime-300';
const claimStatusPalette = {
  pending: '#f59e0b',
  approved: '#8cf18a',
  rejected: '#f87171',
};

const safeString = (value: unknown) => (typeof value === 'string' ? value : '');

const toDateTimeLocal = (input?: string) => {
  if (!input) {
    return '';
  }

  const parsed = new Date(input);
  if (Number.isNaN(parsed.getTime())) {
    return '';
  }

  return parsed.toISOString().slice(0, 16);
};

export const ClaimsVerificationPage = () => {
  const [claims, setClaims] = useState<ClaimItem[]>([]);
  const [selectedId, setSelectedId] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [form, setForm] = useState({
    vesselImo: '',
    vesselMmsi: '',
    vesselName: '',
    vesselHint: '',
    incidentDateTime: '',
    incidentLatitude: 0,
    incidentLongitude: 0,
    reportedLocation: '',
    voyageOrigin: '',
    voyageDestination: '',
    departureDate: '',
    arrivalDate: '',
    claimedWeatherCondition: '',
    analystNotes: '',
    forceRefresh: false,
    checkVesselParticulars: true,
    checkPositionRoute: true,
    checkInspection: true,
    checkWeather: true,
    checkOwnership: true,
  });

  const selectedClaim = claims.find((claim) => claim.id === selectedId) ?? null;

  const pendingCount = useMemo(() => claims.filter((claim) => claim.status === 'pending').length, [claims]);
  const approvedCount = useMemo(() => claims.filter((claim) => claim.status === 'approved').length, [claims]);
  const rejectedCount = useMemo(() => claims.filter((claim) => claim.status === 'rejected').length, [claims]);
  const verifiedCount = useMemo(
    () => claims.filter((claim) => claim.verification?.verdict === 'verified').length,
    [claims],
  );
  const totalEstimate = useMemo(() => claims.reduce((sum, claim) => sum + claim.montantEstime, 0), [claims]);

  const statusData = useMemo(
    () => ({
      labels: ['Pending', 'Approved', 'Rejected'],
      datasets: [
        {
          data: [pendingCount, approvedCount, rejectedCount],
          backgroundColor: ['#f59e0b', '#8cf18a', '#f87171'],
          borderWidth: 0,
        },
      ],
    }),
    [approvedCount, pendingCount, rejectedCount],
  );

  const hydrateForm = useCallback((claim: ClaimItem) => {
    setForm((prev) => ({
      ...prev,
      incidentDateTime: toDateTimeLocal(claim.dateSinistre),
      vesselImo: safeString(claim.verification?.request?.['vesselImo']),
      vesselMmsi: safeString(claim.verification?.request?.['vesselMmsi']),
      vesselName: safeString(claim.verification?.request?.['vesselName']),
      vesselHint: safeString(claim.verification?.request?.['vesselHint']),
      reportedLocation: safeString(claim.verification?.request?.['reportedLocation']),
      voyageOrigin: safeString(claim.verification?.request?.['voyageOrigin']),
      voyageDestination: safeString(claim.verification?.request?.['voyageDestination']),
      departureDate: toDateTimeLocal(safeString(claim.verification?.request?.['departureDate'])),
      arrivalDate: toDateTimeLocal(safeString(claim.verification?.request?.['arrivalDate'])),
      claimedWeatherCondition: safeString(claim.verification?.request?.['claimedWeatherCondition']),
      analystNotes: safeString(claim.verification?.request?.['analystNotes']),
    }));
  }, []);

  useEffect(() => {
    claimsService.getClaims().then((data) => {
      setClaims(data);
      if (data.length) {
        const first = data[0];
        setSelectedId(first.id);
        hydrateForm(first);
      }
    });
  }, [hydrateForm]);

  const onClaimChange = (value: string) => {
    setSelectedId(value);
    const claim = claims.find((item) => item.id === value);
    if (claim) {
      hydrateForm(claim);
    }
  };

  const collectChecks = () => {
    const checks: ClaimVerificationCheck[] = [];
    if (form.checkVesselParticulars) checks.push('vessel_particulars');
    if (form.checkPositionRoute) checks.push('position_route');
    if (form.checkInspection) checks.push('inspection');
    if (form.checkWeather) checks.push('weather');
    if (form.checkOwnership) checks.push('ownership');
    return checks;
  };

  const toOptional = (value: string) => {
    const normalized = value.trim();
    return normalized ? normalized : undefined;
  };

  const onVerify = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!selectedId) {
      return;
    }

    const requestedChecks = collectChecks();
    if (requestedChecks.length === 0 || !form.incidentDateTime) {
      return;
    }

    const payload: ClaimVerificationPayload = {
      vesselImo: toOptional(form.vesselImo),
      vesselMmsi: toOptional(form.vesselMmsi),
      vesselName: toOptional(form.vesselName),
      vesselHint: toOptional(form.vesselHint),
      incidentDateTime: new Date(form.incidentDateTime).toISOString(),
      incidentLatitude: Number(form.incidentLatitude),
      incidentLongitude: Number(form.incidentLongitude),
      reportedLocation: toOptional(form.reportedLocation),
      voyageOrigin: toOptional(form.voyageOrigin),
      voyageDestination: toOptional(form.voyageDestination),
      departureDate: form.departureDate ? new Date(form.departureDate).toISOString() : undefined,
      arrivalDate: form.arrivalDate ? new Date(form.arrivalDate).toISOString() : undefined,
      claimedWeatherCondition: toOptional(form.claimedWeatherCondition),
      analystNotes: toOptional(form.analystNotes),
      forceRefresh: form.forceRefresh,
      requestedChecks,
    };

    setIsSubmitting(true);
    try {
      const updatedClaim = await claimsService.verifyClaim(selectedId, payload);
      setClaims((previous) => previous.map((claim) => (claim.id === updatedClaim.id ? updatedClaim : claim)));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <motion.section
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55, ease: 'easeOut' }}
        className={cardClass}
      >
        <div className="relative overflow-hidden rounded-[28px] p-6 md:p-7">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(123,209,250,0.14),transparent_34%),radial-gradient(circle_at_top_right,rgba(129,236,255,0.08),transparent_30%),radial-gradient(circle_at_bottom,rgba(140,241,138,0.08),transparent_32%)]" />
          <div className="relative space-y-5">
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-300/20 bg-emerald-300/10 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-emerald-200">
              <span className="h-1.5 w-1.5 rounded-full bg-lime-300" />
              Claim verification command room
            </div>

            <div className="space-y-2">
              <p className="text-[10px] uppercase tracking-[0.24em] text-slate-400">Claims intelligence</p>
              <h2 className="text-3xl font-semibold tracking-tight text-white md:text-4xl">Claims Verification</h2>
              <p className="max-w-2xl text-sm leading-6 text-slate-300 md:text-base">
                Verify incidents, route evidence, and review verdicts in a dark glass interface aligned with the dashboard, using chart and globe visuals for operational context.
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              <article className="rounded-2xl border border-slate-700/50 bg-white/5 p-4 backdrop-blur-xl">
                <p className="text-[10px] uppercase tracking-[0.18em] text-slate-400">Claims</p>
                <p className="mt-2 text-2xl font-semibold text-white">{claims.length}</p>
              </article>
              <article className="rounded-2xl border border-slate-700/50 bg-white/5 p-4 backdrop-blur-xl">
                <p className="text-[10px] uppercase tracking-[0.18em] text-slate-400">Pending</p>
                <p className="mt-2 text-2xl font-semibold text-white">{pendingCount}</p>
              </article>
              <article className="rounded-2xl border border-slate-700/50 bg-white/5 p-4 backdrop-blur-xl">
                <p className="text-[10px] uppercase tracking-[0.18em] text-slate-400">Verified</p>
                <p className="mt-2 text-2xl font-semibold text-white">{verifiedCount}</p>
              </article>
              <article className="rounded-2xl border border-slate-700/50 bg-white/5 p-4 backdrop-blur-xl">
                <p className="text-[10px] uppercase tracking-[0.18em] text-slate-400">Estimated value</p>
                <p className="mt-2 text-2xl font-semibold text-white">${totalEstimate.toLocaleString()}</p>
              </article>
            </div>

            <div className="grid gap-4 xl:grid-cols-[1.05fr_0.95fr]">
              <motion.form
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.45 }}
                className="space-y-4 rounded-[24px] border border-slate-700/40 bg-[#03132a]/75 p-5"
                onSubmit={onVerify}
              >
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.18em] text-slate-400">Verification form</p>
                    <p className="text-sm text-slate-200">Select a claim and run the evidence checks</p>
                  </div>
                  <AlertTriangle className="h-4 w-4 text-sky-300" />
                </div>

                <select
                  value={selectedId}
                  onChange={(event) => onClaimChange(event.target.value)}
                  className={inputClass}
                >
                  {claims.map((claim) => (
                    <option key={claim.id} value={claim.id}>
                      {claim.id} - {claim.typeSinistre}
                    </option>
                  ))}
                </select>

                <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                  <input
                    value={form.vesselImo}
                    onChange={(event) => setForm((prev) => ({ ...prev, vesselImo: event.target.value }))}
                    placeholder="Vessel IMO"
                    className={inputClass}
                  />
                  <input
                    value={form.vesselMmsi}
                    onChange={(event) => setForm((prev) => ({ ...prev, vesselMmsi: event.target.value }))}
                    placeholder="Vessel MMSI"
                    className={inputClass}
                  />
                  <input
                    value={form.vesselName}
                    onChange={(event) => setForm((prev) => ({ ...prev, vesselName: event.target.value }))}
                    placeholder="Vessel Name"
                    className={inputClass}
                  />
                  <input
                    type="datetime-local"
                    value={form.incidentDateTime}
                    onChange={(event) => setForm((prev) => ({ ...prev, incidentDateTime: event.target.value }))}
                    className={inputClass}
                  />
                  <input
                    type="number"
                    value={form.incidentLatitude}
                    onChange={(event) => setForm((prev) => ({ ...prev, incidentLatitude: Number(event.target.value) }))}
                    placeholder="Latitude"
                    className={inputClass}
                  />
                  <input
                    type="number"
                    value={form.incidentLongitude}
                    onChange={(event) => setForm((prev) => ({ ...prev, incidentLongitude: Number(event.target.value) }))}
                    placeholder="Longitude"
                    className={inputClass}
                  />
                  <input
                    value={form.reportedLocation}
                    onChange={(event) => setForm((prev) => ({ ...prev, reportedLocation: event.target.value }))}
                    placeholder="Reported Location"
                    className={inputClass}
                  />
                  <input
                    value={form.voyageOrigin}
                    onChange={(event) => setForm((prev) => ({ ...prev, voyageOrigin: event.target.value }))}
                    placeholder="Voyage Origin"
                    className={inputClass}
                  />
                  <input
                    value={form.voyageDestination}
                    onChange={(event) => setForm((prev) => ({ ...prev, voyageDestination: event.target.value }))}
                    placeholder="Voyage Destination"
                    className={inputClass}
                  />
                  <input
                    type="datetime-local"
                    value={form.departureDate}
                    onChange={(event) => setForm((prev) => ({ ...prev, departureDate: event.target.value }))}
                    className={inputClass}
                  />
                  <input
                    type="datetime-local"
                    value={form.arrivalDate}
                    onChange={(event) => setForm((prev) => ({ ...prev, arrivalDate: event.target.value }))}
                    className={inputClass}
                  />
                  <input
                    value={form.claimedWeatherCondition}
                    onChange={(event) => setForm((prev) => ({ ...prev, claimedWeatherCondition: event.target.value }))}
                    placeholder="Claimed Weather Condition"
                    className={inputClass}
                  />
                  <textarea
                    value={form.analystNotes}
                    onChange={(event) => setForm((prev) => ({ ...prev, analystNotes: event.target.value }))}
                    placeholder="Analyst Notes"
                    rows={3}
                    className={`${inputClass} md:col-span-3`}
                  />
                </div>

                <div className="grid grid-cols-2 gap-2 rounded-[24px] border border-slate-700/50 bg-[#03132a]/70 p-4 text-sm md:grid-cols-3">
                  <label className="flex items-center gap-2 text-slate-300">
                    <input
                      type="checkbox"
                      checked={form.checkVesselParticulars}
                      onChange={(event) => setForm((prev) => ({ ...prev, checkVesselParticulars: event.target.checked }))}
                      className={checkboxClass}
                    />
                    Vessel Particulars
                  </label>
                  <label className="flex items-center gap-2 text-slate-300">
                    <input
                      type="checkbox"
                      checked={form.checkPositionRoute}
                      onChange={(event) => setForm((prev) => ({ ...prev, checkPositionRoute: event.target.checked }))}
                      className={checkboxClass}
                    />
                    Position Route
                  </label>
                  <label className="flex items-center gap-2 text-slate-300">
                    <input
                      type="checkbox"
                      checked={form.checkInspection}
                      onChange={(event) => setForm((prev) => ({ ...prev, checkInspection: event.target.checked }))}
                      className={checkboxClass}
                    />
                    Inspection
                  </label>
                  <label className="flex items-center gap-2 text-slate-300">
                    <input
                      type="checkbox"
                      checked={form.checkWeather}
                      onChange={(event) => setForm((prev) => ({ ...prev, checkWeather: event.target.checked }))}
                      className={checkboxClass}
                    />
                    Weather
                  </label>
                  <label className="flex items-center gap-2 text-slate-300">
                    <input
                      type="checkbox"
                      checked={form.checkOwnership}
                      onChange={(event) => setForm((prev) => ({ ...prev, checkOwnership: event.target.checked }))}
                      className={checkboxClass}
                    />
                    Ownership
                  </label>
                  <label className="flex items-center gap-2 text-slate-300">
                    <input
                      type="checkbox"
                      checked={form.forceRefresh}
                      onChange={(event) => setForm((prev) => ({ ...prev, forceRefresh: event.target.checked }))}
                      className={checkboxClass}
                    />
                    Force Refresh
                  </label>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting || !selectedId}
                  className="inline-flex items-center justify-center gap-2 rounded-2xl bg-[#6de36c] px-4 py-3 text-sm font-semibold text-[#04180c] transition hover:bg-[#8cf18a] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {isSubmitting ? 'Running Verification...' : 'Run Verification'}
                  <ArrowRight className="h-4 w-4" />
                </button>
              </motion.form>

              <div className="grid gap-4">
                <div className="rounded-[24px] border border-slate-700/40 bg-[#03132a]/75 p-5">
                  <div className="mb-4 flex items-center justify-between gap-3">
                    <div>
                      <p className="text-[10px] uppercase tracking-[0.18em] text-slate-400">Claim status mix</p>
                      <p className="text-sm text-slate-200">Operational distribution</p>
                    </div>
                    <Radar className="h-4 w-4 text-sky-300" />
                  </div>
                  <div className="h-64">
                    <Doughnut
                      data={statusData}
                      options={{
                        maintainAspectRatio: false,
                        cutout: '70%',
                        plugins: {
                          legend: {
                            position: 'bottom',
                            labels: { color: '#9eabc7', font: { size: 10 } },
                          },
                        },
                      }}
                    />
                  </div>
                </div>

                <div className="rounded-[24px] border border-slate-700/40 bg-[#03132a]/75 p-5">
                  <div className="mb-4 flex items-center justify-between gap-3">
                    <div>
                      <p className="text-[10px] uppercase tracking-[0.18em] text-slate-400">Incident map</p>
                      <p className="text-sm text-slate-200">Evidence routing and geography</p>
                    </div>
                    <Globe2 className="h-4 w-4 text-sky-300" />
                  </div>
                  <div className="relative min-h-[280px] overflow-hidden rounded-[20px] border border-slate-700/40 bg-[#021224]">
                    <InteractiveGlobe
                      size={440}
                      dotColor="rgba(123, 209, 250, ALPHA)"
                      arcColor="rgba(123, 209, 250, 0.34)"
                      markerColor="rgba(129, 236, 255, 1)"
                      className="mx-auto"
                    />
                    <div className="absolute left-4 top-4 rounded-2xl border border-red-300/20 bg-red-300/10 px-3 py-2 backdrop-blur-sm">
                      <p className="text-[9px] uppercase tracking-[0.18em] text-red-200">Claim risk</p>
                      <p className="mt-1 text-sm font-medium text-white">Selected review</p>
                    </div>
                    <div className="absolute bottom-4 right-4 rounded-2xl border border-emerald-300/20 bg-emerald-300/10 px-3 py-2 backdrop-blur-sm">
                      <p className="text-[9px] uppercase tracking-[0.18em] text-emerald-200">Queue</p>
                      <p className="mt-1 text-sm font-medium text-white">{pendingCount} pending</p>
                    </div>
                  </div>
                </div>

                {selectedClaim && (
                  <div className="rounded-[24px] border border-slate-700/40 bg-[#03132a]/75 p-5">
                    <div className="mb-3 flex items-center justify-between gap-3">
                      <div>
                        <p className="text-[10px] uppercase tracking-[0.18em] text-slate-400">Selected claim</p>
                        <p className="text-sm text-slate-200">{selectedClaim.id}</p>
                      </div>
                      <CheckCircle2 className="h-4 w-4 text-lime-300" />
                    </div>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <article className="rounded-2xl border border-slate-700/50 bg-white/5 p-4">
                        <p className="text-[10px] uppercase tracking-[0.18em] text-slate-400">Status</p>
                        <p className="mt-2 text-lg font-semibold text-white">{selectedClaim.status}</p>
                        <p className="mt-1 text-xs text-slate-500">{selectedClaim.typeSinistre}</p>
                      </article>
                      <article className="rounded-2xl border border-slate-700/50 bg-white/5 p-4">
                        <p className="text-[10px] uppercase tracking-[0.18em] text-slate-400">Estimate</p>
                        <p className="mt-2 text-lg font-semibold text-white">${selectedClaim.montantEstime.toLocaleString()}</p>
                        <p className="mt-1 text-xs text-slate-500">Created {new Date(selectedClaim.createdAt).toLocaleDateString()}</p>
                      </article>
                    </div>
                    {selectedClaim.verification ? (
                      <div className="mt-3 rounded-2xl border border-emerald-300/20 bg-emerald-300/10 p-4 text-sm text-emerald-100">
                        <p className="text-[10px] uppercase tracking-[0.18em] text-emerald-200">Latest verdict</p>
                        <p className="mt-2 font-semibold">{selectedClaim.verification.verdict}</p>
                        <p className="mt-1">Fraud score {selectedClaim.verification.fraudScore}</p>
                      </div>
                    ) : (
                      <div className="mt-3 rounded-2xl border border-sky-300/20 bg-sky-300/10 p-4 text-sm text-sky-100">
                        No verification verdict yet.
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </motion.section>

      {selectedClaim?.verification && (
        <motion.section
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.06 }}
          className={cardClass}
        >
          <div className="border-b border-sky-400/10 p-4 md:p-5">
            <h3 className="text-base font-semibold uppercase tracking-[0.08em] text-white">Latest verification result</h3>
          </div>
          <div className="grid gap-3 p-4 md:grid-cols-3 md:p-5">
            <article className="rounded-2xl border border-slate-700/50 bg-white/5 p-4">
              <p className="text-[10px] uppercase tracking-[0.18em] text-slate-400">Verdict</p>
              <p className="mt-2 text-2xl font-semibold text-white">{selectedClaim.verification.verdict}</p>
            </article>
            <article className="rounded-2xl border border-slate-700/50 bg-white/5 p-4">
              <p className="text-[10px] uppercase tracking-[0.18em] text-slate-400">Fraud score</p>
              <p className="mt-2 text-2xl font-semibold text-white">{selectedClaim.verification.fraudScore}</p>
            </article>
            <article className="rounded-2xl border border-slate-700/50 bg-white/5 p-4">
              <p className="text-[10px] uppercase tracking-[0.18em] text-slate-400">Verified by</p>
              <p className="mt-2 text-sm text-white">{selectedClaim.verification.verifiedBy}</p>
              <p className="mt-1 text-xs text-slate-500">{new Date(selectedClaim.verification.verifiedAt).toLocaleString()}</p>
            </article>
          </div>
          <div className="border-t border-sky-400/10 p-4 text-sm md:p-5">
            <p className="text-[10px] uppercase tracking-[0.18em] text-slate-400">Inconsistencies</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {selectedClaim.verification.inconsistencies.length ? (
                selectedClaim.verification.inconsistencies.map((item) => (
                  <span key={item} className="rounded-full border border-red-300/20 bg-red-300/10 px-3 py-1 text-xs text-red-200">
                    {item}
                  </span>
                ))
              ) : (
                <span className="rounded-full border border-emerald-300/20 bg-emerald-300/10 px-3 py-1 text-xs text-emerald-200">
                  No inconsistencies detected
                </span>
              )}
            </div>
          </div>
        </motion.section>
      )}

      <motion.section
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, delay: 0.12 }}
        className={cardClass}
      >
        <div className="border-b border-sky-400/10 p-4 md:p-5">
          <h3 className="text-base font-semibold uppercase tracking-[0.08em] text-white">Claims table</h3>
          <p className="mt-1 text-xs uppercase tracking-[0.16em] text-slate-400">Status and verdict overview</p>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-[820px] w-full text-left text-sm">
            <thead className="bg-[#03132a]/85 text-[10px] uppercase tracking-[0.14em] text-slate-400">
              <tr>
                <th className="px-4 py-4">ID</th>
                <th className="px-4 py-4">Status</th>
                <th className="px-4 py-4">Amount</th>
                <th className="px-4 py-4">Verdict</th>
                <th className="px-4 py-4">Created</th>
              </tr>
            </thead>
            <tbody>
              {claims.map((claim) => (
                <tr key={claim.id} className="border-t border-slate-800/70 text-slate-300 transition hover:bg-white/5">
                  <td className="px-4 py-4 font-mono text-xs text-sky-300">{claim.id}</td>
                  <td className="px-4 py-4">
                    <span
                      className="rounded-full border px-2.5 py-1 text-[10px] uppercase tracking-[0.12em]"
                      style={{
                        borderColor: `${claimStatusPalette[claim.status]}40`,
                        backgroundColor: `${claimStatusPalette[claim.status]}15`,
                        color: claimStatusPalette[claim.status],
                      }}
                    >
                      {claim.status}
                    </span>
                  </td>
                  <td className="px-4 py-4 text-slate-200">${claim.montantEstime.toLocaleString()}</td>
                  <td className="px-4 py-4 text-slate-400">{claim.verification?.verdict ?? 'not verified'}</td>
                  <td className="px-4 py-4 text-xs text-slate-500">{new Date(claim.createdAt).toLocaleDateString()}</td>
                </tr>
              ))}
              {claims.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-4 py-6 text-sm text-slate-400">
                    No claims loaded yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </motion.section>
    </div>
  );
};
