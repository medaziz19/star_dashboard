'use client';

import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  ChartColumnIncreasing,
  FileText,
  Radar,
  Siren,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { Component as InteractiveGlobe } from '@/components/ui/interactive-globe';
import { cn } from '@/lib/utils';

type MetricTone = 'success' | 'warning' | 'neutral';

interface MetricItem {
  label: string;
  value: string;
  delta: string;
  tone: MetricTone;
  icon: ReactNode;
}

interface ActionItem {
  label: string;
  description: string;
  to: string;
  icon: ReactNode;
}

interface CommandCenterHeroProps {
  userName?: string;
  statusLabel?: string;
  statusMessage?: string;
  metrics?: MetricItem[];
  actions?: ActionItem[];
  className?: string;
}

const defaultMetrics: MetricItem[] = [
  {
    label: 'Active Policies',
    value: '1,247',
    delta: '+12.5%',
    tone: 'success',
    icon: <ShieldCheck className="h-4 w-4" />,
  },
  {
    label: 'Claims Under Review',
    value: '18',
    delta: '-3 today',
    tone: 'warning',
    icon: <FileText className="h-4 w-4" />,
  },
  {
    label: 'Forecast Confidence',
    value: '94.8%',
    delta: '+1.3%',
    tone: 'success',
    icon: <Radar className="h-4 w-4" />,
  },
  {
    label: 'Premium Velocity',
    value: '$24.8M',
    delta: '+15.3%',
    tone: 'neutral',
    icon: <ChartColumnIncreasing className="h-4 w-4" />,
  },
];

const defaultActions: ActionItem[] = [
  {
    label: 'Review Requests',
    description: 'Prioritise underwriting items that need analyst attention.',
    to: '/requests',
    icon: <FileText className="h-4 w-4" />,
  },
  {
    label: 'Verify Claims',
    description: 'Run evidence checks and anomaly review in one pass.',
    to: '/claims-verification',
    icon: <Siren className="h-4 w-4" />,
  },
  {
    label: 'Open Forecast',
    description: 'Inspect drift, exposure, and emerging corridor risk.',
    to: '/forecast',
    icon: <Radar className="h-4 w-4" />,
  },
  {
    label: 'View Analytics',
    description: 'Track premium, incident, and portfolio trends.',
    to: '/analytics',
    icon: <ChartColumnIncreasing className="h-4 w-4" />,
  },
];

const toneStyles: Record<MetricTone, string> = {
  success: 'border-emerald-300/20 bg-emerald-300/10 text-emerald-200',
  warning: 'border-amber-300/20 bg-amber-300/10 text-amber-200',
  neutral: 'border-sky-300/20 bg-sky-300/10 text-sky-200',
};

export const CommandCenterHero = ({
  userName = 'Administrator',
  statusLabel = 'Live risk posture',
  statusMessage = 'All monitored corridors are within tolerance.',
  metrics = defaultMetrics,
  actions = defaultActions,
  className,
}: CommandCenterHeroProps) => {
  return (
    <motion.section
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.55, ease: 'easeOut' }}
      className={cn(
        'relative overflow-hidden rounded-[28px] border border-sky-400/10 bg-slate-950/75 p-5 shadow-[0_30px_90px_rgba(0,0,0,0.45)] backdrop-blur-2xl md:p-6',
        className,
      )}
    >
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(123,209,250,0.12),transparent_34%),radial-gradient(circle_at_80%_20%,rgba(129,236,255,0.1),transparent_30%),radial-gradient(circle_at_50%_100%,rgba(112,255,178,0.08),transparent_35%)]" />
      <div
        className="pointer-events-none absolute inset-0 opacity-20"
        style={{
          backgroundImage:
            'linear-gradient(rgba(123,209,250,0.09) 1px, transparent 1px), linear-gradient(90deg, rgba(123,209,250,0.09) 1px, transparent 1px)',
          backgroundSize: '64px 64px',
        }}
      />

      <div className="relative grid gap-6 xl:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]">
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-2 rounded-full border border-emerald-300/20 bg-emerald-300/10 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-emerald-200">
              <span className="h-1.5 w-1.5 rounded-full bg-lime-300 shadow-[0_0_10px_rgba(129,236,255,0.8)]" />
              {statusLabel}
            </span>
            <span className="inline-flex items-center gap-2 rounded-full border border-sky-300/20 bg-sky-300/10 px-3 py-1 text-[10px] uppercase tracking-[0.16em] text-sky-200">
              <Sparkles className="h-3.5 w-3.5" />
              21st.dev enhanced
            </span>
          </div>

          <div className="space-y-2">
            <p className="text-[10px] uppercase tracking-[0.28em] text-slate-400">Star Assurance Command Center</p>
            <h2 className="max-w-2xl text-3xl font-semibold tracking-tight text-white md:text-4xl">
              A sharper operational view for {userName}
            </h2>
            <p className="max-w-xl text-sm leading-6 text-slate-400 md:text-base">
              Monitor cargo risk, claims, and portfolio posture from one glass surface.
              The new layout keeps critical actions close while preserving the live globe and anomaly feed.
            </p>
            <p className="max-w-xl text-[10px] uppercase tracking-[0.18em] text-slate-500">
              {statusMessage}
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {metrics.map((metric) => (
              <article
                key={metric.label}
                className="rounded-2xl border border-slate-700/60 bg-white/5 p-4 backdrop-blur-sm"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.18em] text-slate-400">{metric.label}</p>
                    <p className="mt-2 text-2xl font-semibold text-white">{metric.value}</p>
                  </div>
                  <div className="rounded-full border border-sky-300/20 bg-sky-300/10 p-2 text-sky-200">
                    {metric.icon}
                  </div>
                </div>
                <div className="mt-4 flex items-center justify-between">
                  <span className={cn('rounded-full border px-2.5 py-1 text-[10px] uppercase tracking-[0.14em]', toneStyles[metric.tone])}>
                    {metric.delta}
                  </span>
                  <span className="text-[10px] uppercase tracking-[0.14em] text-slate-500">Live feed</span>
                </div>
              </article>
            ))}
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            {actions.map((action) => (
              <Link
                key={action.label}
                to={action.to}
                className="group rounded-2xl border border-slate-700/60 bg-[#03132a]/70 p-4 transition hover:-translate-y-0.5 hover:border-sky-300/30 hover:bg-[#081a31]/90"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="rounded-xl border border-sky-300/20 bg-sky-300/10 p-2 text-sky-200 transition group-hover:border-lime-300/30 group-hover:text-lime-200">
                      {action.icon}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-slate-100">{action.label}</p>
                      <p className="mt-1 text-xs leading-5 text-slate-400">{action.description}</p>
                    </div>
                  </div>
                  <ArrowRight className="mt-1 h-4 w-4 text-slate-500 transition group-hover:translate-x-1 group-hover:text-sky-200" />
                </div>
              </Link>
            ))}
          </div>
        </div>

        <div className="relative overflow-hidden rounded-[26px] border border-sky-400/10 bg-slate-950/50 p-4 shadow-[0_18px_60px_rgba(0,0,0,0.35)]">
          <div className="absolute inset-0 bg-gradient-to-br from-sky-400/10 via-transparent to-emerald-400/10" />
          <div className="relative flex h-full flex-col gap-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-[10px] uppercase tracking-[0.2em] text-slate-400">Operational Globe</p>
                <p className="text-sm text-slate-200">Global lanes, live coverage, anomaly heat.</p>
              </div>
              <div className="rounded-full border border-emerald-300/20 bg-emerald-300/10 px-3 py-1 text-[10px] uppercase tracking-[0.16em] text-emerald-200">
                Sync healthy
              </div>
            </div>

            <div className="relative min-h-[320px] overflow-hidden rounded-[24px] border border-slate-700/40 bg-[#03132a]/70">
              <InteractiveGlobe
                size={520}
                dotColor="rgba(123, 209, 250, ALPHA)"
                arcColor="rgba(123, 209, 250, 0.34)"
                markerColor="rgba(129, 236, 255, 1)"
                className="mx-auto"
              />
              <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_35%,transparent_0%,transparent_45%,rgba(4,17,37,0.4)_100%)]" />

              <div className="absolute left-4 top-4 rounded-2xl border border-red-300/20 bg-red-300/10 px-3 py-2 backdrop-blur-sm">
                <p className="text-[9px] uppercase tracking-[0.18em] text-red-200">Risk hotspot</p>
                <p className="mt-1 text-sm font-medium text-white">North Atlantic 84.2</p>
              </div>

              <div className="absolute right-4 top-4 rounded-2xl border border-sky-300/20 bg-sky-300/10 px-3 py-2 backdrop-blur-sm">
                <p className="text-[9px] uppercase tracking-[0.18em] text-sky-200">Route</p>
                <p className="mt-1 text-sm font-medium text-white">Alpha-9 active</p>
              </div>

              <div className="absolute bottom-4 left-4 right-4 grid gap-3 sm:grid-cols-2">
                <div className="rounded-2xl border border-slate-700/50 bg-slate-950/75 p-3">
                  <p className="text-[9px] uppercase tracking-[0.18em] text-slate-500">Data feed</p>
                  <p className="mt-1 text-sm font-medium text-white">0.4 ms latency</p>
                </div>
                <div className="rounded-2xl border border-slate-700/50 bg-slate-950/75 p-3">
                  <p className="text-[9px] uppercase tracking-[0.18em] text-slate-500">Analyst posture</p>
                  <p className="mt-1 text-sm font-medium text-white">Ready for review</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </motion.section>
  );
};