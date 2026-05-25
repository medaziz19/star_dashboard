import { useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  BrainCircuit,
  CheckCircle2,
  CircleDollarSign,
  FileCheck2,
  PackageCheck,
  Route,
  ShieldAlert,
  XCircle,
} from 'lucide-react';
import { requestsService } from '../services/requestsService';
import type { InsuranceRequest, RequestStatus } from '../types/api';

const cardClass =
  'rounded-[28px] border border-sky-400/10 bg-slate-950/70 p-5 shadow-[0_24px_70px_rgba(0,0,0,0.35)] backdrop-blur-2xl';

const statusPalette: Record<RequestStatus, string> = {
  pending: '#f59e0b',
  assessed: '#7bd1fa',
  approved: '#8cf18a',
  rejected: '#f87171',
  active: '#81ecff',
};

const workflow: Array<{ status: RequestStatus; label: string; description: string }> = [
  { status: 'pending', label: 'Request created', description: 'Client submitted cargo data' },
  { status: 'assessed', label: 'AI assessed', description: 'Risk score and premium calculated' },
  { status: 'approved', label: 'Validated', description: 'Business decision confirmed' },
  { status: 'active', label: 'Contract active', description: 'Coverage can be managed' },
];

const rejectedStep = { status: 'rejected' as const, label: 'Rejected', description: 'Request closed by admin' };

const formatDate = (value?: string) => (value ? new Date(value).toLocaleDateString('fr-TN') : 'n/a');
const formatDateTime = (value?: string) => (value ? new Date(value).toLocaleString('fr-TN') : 'n/a');
const formatCurrency = (value?: number) =>
  value === undefined || value === null
    ? 'n/a'
    : new Intl.NumberFormat('fr-TN', { style: 'currency', currency: 'TND', maximumFractionDigits: 2 }).format(value);
const formatPercent = (value?: number) =>
  value === undefined || value === null ? 'n/a' : `${Math.round(value * 100)}%`;
const formatNumber = (value?: number) =>
  value === undefined || value === null ? 'n/a' : new Intl.NumberFormat('fr-TN', { maximumFractionDigits: 4 }).format(value);

export const RequestDetailPage = () => {
  const { id } = useParams();
  const [request, setRequest] = useState<InsuranceRequest | null>(null);
  const [reason, setReason] = useState('');
  const [overrideRiskScore, setOverrideRiskScore] = useState('');
  const [overridePremium, setOverridePremium] = useState('');
  const [formError, setFormError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isAssessing, setIsAssessing] = useState(false);

  const applyRequestData = (data: InsuranceRequest) => {
    setRequest(data);
    setOverrideRiskScore(
      data.riskAssessment?.riskScore !== undefined ? String(data.riskAssessment.riskScore) : '',
    );
    setOverridePremium(
      data.premiumCalculation?.totalPremium !== undefined
        ? String(data.premiumCalculation.totalPremium)
        : '',
    );
  };

  const loadRequest = async () => {
    if (!id) {
      return;
    }

    const data = await requestsService.getRequestById(id);
    applyRequestData(data);
  };

  useEffect(() => {
    if (!id) {
      return;
    }

    let isActive = true;
    requestsService.getRequestById(id).then((data) => {
      if (isActive) {
        applyRequestData(data);
      }
    });

    return () => {
      isActive = false;
    };
  }, [id]);

  const activeSteps = useMemo(() => {
    if (request?.status === 'rejected') {
      return [workflow[0], rejectedStep];
    }
    return workflow;
  }, [request?.status]);

  const currentStepIndex = useMemo(() => {
    if (!request) {
      return 0;
    }
    return Math.max(
      0,
      activeSteps.findIndex((step) => step.status === request.status),
    );
  }, [activeSteps, request]);

  const canDecide = request?.status === 'pending' || request?.status === 'assessed';

  const runAssessment = async () => {
    if (!id) {
      return;
    }
    setIsAssessing(true);
    try {
      await requestsService.assessRequest(id);
      await loadRequest();
    } finally {
      setIsAssessing(false);
    }
  };

  const submitDecision = async (approved: boolean) => {
    if (!id || !request) {
      return;
    }

    setFormError('');
    if (!approved && !reason.trim()) {
      setFormError('A reason is required when rejecting a request.');
      return;
    }

    const score = Number(overrideRiskScore);
    const hasOverride = overrideRiskScore.trim().length > 0;
    const premium = Number(overridePremium);
    const hasPremiumOverride = overridePremium.trim().length > 0;

    if (hasOverride && (!Number.isFinite(score) || score < 0 || score > 1)) {
      setFormError('Risk score override must be between 0 and 1.');
      return;
    }

    if (hasPremiumOverride && (!Number.isFinite(premium) || premium < 0)) {
      setFormError('Premium override must be a positive amount.');
      return;
    }

    setIsSubmitting(true);
    try {
      await requestsService.validateRequest(id, {
        approved,
        reason: reason.trim() || undefined,
        overrideRiskScore: approved && hasOverride ? score : undefined,
        overridePremium: approved && hasPremiumOverride ? premium : undefined,
      });
      await loadRequest();
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!request) {
    return <div className="text-sm text-slate-400">Loading request details...</div>;
  }

  const statusColor = statusPalette[request.status];

  return (
    <div className="space-y-6">
      <section className={cardClass}>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <Link
              to="/requests"
              className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.14em] text-slate-400 transition hover:text-sky-200"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to queue
            </Link>
            <p className="mt-5 text-[10px] uppercase tracking-[0.24em] text-sky-300">
              Underwriting request
            </p>
            <h2 className="mt-2 break-all text-3xl font-semibold text-white md:text-4xl">
              {request.clientName ?? request.clientEmail ?? request.id}
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-300">
              {request.origin} to {request.destination} · {request.transportType} · created{' '}
              {formatDateTime(request.createdAt)}
            </p>
          </div>
          <span
            className="rounded-full border px-3 py-1.5 text-[10px] uppercase tracking-[0.13em]"
            style={{
              borderColor: `${statusColor}40`,
              backgroundColor: `${statusColor}15`,
              color: statusColor,
            }}
          >
            {request.status}
          </span>
        </div>

        <div className="mt-7 grid gap-3 md:grid-cols-4">
          <MetricCard icon={<PackageCheck className="h-5 w-5" />} label="Cargo value" value={formatCurrency(request.cargoValue)} />
          <MetricCard icon={<BrainCircuit className="h-5 w-5" />} label="Risk score" value={formatPercent(request.riskAssessment?.riskScore)} />
          <MetricCard icon={<CircleDollarSign className="h-5 w-5" />} label="Premium" value={formatCurrency(request.premiumCalculation?.totalPremium)} />
          <MetricCard icon={<FileCheck2 className="h-5 w-5" />} label="Risk category" value={request.riskAssessment?.riskCategory ?? 'not assessed'} />
        </div>
      </section>

      <section className={cardClass}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-semibold uppercase tracking-[0.08em] text-white">Workflow</h3>
            <p className="mt-1 text-xs uppercase tracking-[0.16em] text-slate-400">
              Client request to business decision
            </p>
          </div>
          <button
            type="button"
            onClick={runAssessment}
            disabled={isAssessing || request.status === 'approved' || request.status === 'rejected'}
            className="inline-flex items-center gap-2 rounded-2xl bg-[#7bd1fa] px-4 py-2 text-sm font-semibold text-[#003a53] transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <BrainCircuit className="h-4 w-4" />
            {isAssessing ? 'Running AI...' : request.riskAssessment ? 'Re-run AI assessment' : 'Run AI assessment'}
          </button>
        </div>

        <div className="mt-6 grid gap-3 md:grid-cols-4">
          {activeSteps.map((step, index) => {
            const isDone = index <= currentStepIndex;
            const color = step.status === 'rejected' ? statusPalette.rejected : isDone ? statusPalette[step.status] : '#64748b';
            return (
              <article key={step.status} className="rounded-2xl border border-slate-700/50 bg-white/5 p-4">
                <div
                  className="flex h-9 w-9 items-center justify-center rounded-full border text-sm font-semibold"
                  style={{ borderColor: `${color}66`, color, backgroundColor: `${color}18` }}
                >
                  {isDone ? <CheckCircle2 className="h-4 w-4" /> : index + 1}
                </div>
                <p className="mt-3 text-sm font-semibold text-white">{step.label}</p>
                <p className="mt-1 text-xs leading-5 text-slate-400">{step.description}</p>
              </article>
            );
          })}
        </div>
      </section>

      <div className="grid gap-5 xl:grid-cols-[1.05fr_0.95fr]">
        <section className={cardClass}>
          <h3 className="text-base font-semibold uppercase tracking-[0.08em] text-white">Request data</h3>
          <div className="mt-4 grid gap-3 md:grid-cols-2">
            <InfoItem label="Client" value={request.clientName ?? 'n/a'} />
            <InfoItem label="Email" value={request.clientEmail ?? 'n/a'} />
            <InfoItem label="Cargo type" value={request.cargoType ?? 'n/a'} />
            <InfoItem label="Product category" value={request.productCategory ?? 'n/a'} />
            <InfoItem label="Weight" value={request.weightMt ? `${request.weightMt} mt` : 'n/a'} />
            <InfoItem label="Carrier reliability" value={formatPercent(request.carrierReliabilityScore)} />
            <InfoItem label="Departure" value={formatDate(request.departureDate)} />
            <InfoItem label="Arrival" value={formatDate(request.arrivalDate)} />
            <InfoItem label="Hazardous materials" value={request.hazardousMaterials ? 'Yes' : 'No'} />
            <InfoItem label="Temperature controlled" value={request.temperatureControlled ? 'Yes' : 'No'} />
          </div>

          <div className="mt-4 rounded-2xl border border-slate-700/50 bg-[#03132a]/70 p-4">
            <div className="flex items-center gap-2 text-sky-200">
              <Route className="h-4 w-4" />
              <p className="text-xs font-semibold uppercase tracking-[0.14em]">Route coordinates</p>
            </div>
            <div className="mt-3 grid gap-2 text-sm text-slate-300 md:grid-cols-2">
              <p>Origin: {request.originLat ?? 'n/a'}, {request.originLon ?? 'n/a'}</p>
              <p>Destination: {request.destinationLat ?? 'n/a'}, {request.destinationLon ?? 'n/a'}</p>
            </div>
          </div>
        </section>

        <section className={cardClass}>
          <h3 className="text-base font-semibold uppercase tracking-[0.08em] text-white">Risk and premium</h3>
          <div className="mt-4 space-y-3">
            <InfoItem label="Risk score" value={formatPercent(request.riskAssessment?.riskScore)} />
            <InfoItem label="Confidence" value={formatPercent(request.riskAssessment?.confidenceScore)} />
            <InfoItem label="Predicted incidents" value={formatNumber(request.riskAssessment?.predictedIncidents)} />
            <InfoItem label="Base premium" value={formatCurrency(request.premiumCalculation?.basePremium)} />
            <InfoItem label="Risk multiplier" value={formatNumber(request.premiumCalculation?.riskMultiplier)} />
            <InfoItem label="Total premium" value={formatCurrency(request.premiumCalculation?.totalPremium)} />
          </div>

          {request.riskAssessment?.breakdown ? (
            <div className="mt-5">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">Risk breakdown</p>
              <div className="mt-3 space-y-2">
                {Object.entries(request.riskAssessment.breakdown)
                  .filter(([, value]) => value !== undefined && value !== null)
                  .map(([key, value]) => (
                    <RiskBar key={key} label={key} value={Number(value)} />
                  ))}
              </div>
            </div>
          ) : null}
        </section>
      </div>

      <section className={cardClass}>
        <div className="flex items-start gap-3">
          <ShieldAlert className="mt-1 h-5 w-5 text-amber-300" />
          <div>
            <h3 className="text-base font-semibold uppercase tracking-[0.08em] text-white">Business decision</h3>
            <p className="mt-1 text-sm text-slate-400">
              Approving will ensure an AI assessment exists, calculate the premium, apply optional overrides, then mark the request as approved.
            </p>
          </div>
        </div>

        <div className="mt-5 grid gap-3 md:grid-cols-3">
          <label className="text-sm text-slate-300">
            Override risk score (0 to 1)
            <input
              type="number"
              min={0}
              max={1}
              step={0.01}
              value={overrideRiskScore}
              onChange={(event) => setOverrideRiskScore(event.target.value)}
              className="mt-2 w-full rounded-2xl border border-slate-700/60 bg-[#021224] px-3 py-3 text-sm text-slate-100 outline-none transition focus:border-sky-300/40"
            />
          </label>
          <label className="text-sm text-slate-300">
            Override premium (TND)
            <input
              type="number"
              min={0}
              step={1}
              value={overridePremium}
              onChange={(event) => setOverridePremium(event.target.value)}
              className="mt-2 w-full rounded-2xl border border-slate-700/60 bg-[#021224] px-3 py-3 text-sm text-slate-100 outline-none transition focus:border-sky-300/40"
            />
          </label>
          <label className="text-sm text-slate-300">
            Review notes
            <textarea
              value={reason}
              onChange={(event) => setReason(event.target.value)}
              rows={3}
              className="mt-2 w-full rounded-2xl border border-slate-700/60 bg-[#021224] px-3 py-3 text-sm text-slate-100 outline-none transition focus:border-sky-300/40"
            />
          </label>
        </div>

        {formError ? <p className="mt-3 text-sm text-red-300">{formError}</p> : null}

        <div className="mt-5 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => submitDecision(true)}
            disabled={isSubmitting || !canDecide}
            className="inline-flex items-center gap-2 rounded-2xl bg-[#6de36c] px-4 py-3 text-sm font-semibold text-[#04180c] transition hover:bg-[#8cf18a] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <CheckCircle2 className="h-4 w-4" />
            {isSubmitting ? 'Saving...' : 'Approve request'}
          </button>
          <button
            type="button"
            onClick={() => submitDecision(false)}
            disabled={isSubmitting || !canDecide}
            className="inline-flex items-center gap-2 rounded-2xl border border-red-300/30 bg-red-300/10 px-4 py-3 text-sm font-semibold text-red-200 transition hover:bg-red-300/15 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <XCircle className="h-4 w-4" />
            Reject request
          </button>
        </div>
      </section>
    </div>
  );
};

const MetricCard = ({ icon, label, value }: { icon: ReactNode; label: string; value: string }) => (
  <article className="rounded-2xl border border-slate-700/50 bg-white/5 p-4">
    <div className="text-sky-300">{icon}</div>
    <p className="mt-3 text-[10px] uppercase tracking-[0.18em] text-slate-400">{label}</p>
    <p className="mt-2 break-words text-xl font-semibold text-white">{value}</p>
  </article>
);

const InfoItem = ({ label, value }: { label: string; value: string }) => (
  <div className="rounded-2xl border border-slate-700/50 bg-white/5 p-4">
    <p className="text-[10px] uppercase tracking-[0.18em] text-slate-400">{label}</p>
    <p className="mt-2 break-words text-sm font-medium text-slate-100">{value}</p>
  </div>
);

const RiskBar = ({ label, value }: { label: string; value: number }) => (
  <div>
    <div className="mb-1 flex justify-between text-xs text-slate-400">
      <span className="capitalize">{label}</span>
      <span>{formatPercent(value)}</span>
    </div>
    <div className="h-2 rounded-full bg-slate-800">
      <div
        className="h-2 rounded-full bg-[#7bd1fa]"
        style={{ width: `${Math.max(2, Math.min(100, value * 100))}%` }}
      />
    </div>
  </div>
);
