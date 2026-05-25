import { useEffect, useMemo, useState } from 'react';
import {
  ArcElement,
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Legend,
  LinearScale,
  LineElement,
  PointElement,
  Tooltip,
} from 'chart.js';
import { Bar, Doughnut, Line } from 'react-chartjs-2';
import { Activity, BadgeDollarSign, CircleDollarSign, Gauge, ShieldAlert, ShieldCheck, TrendingUp } from 'lucide-react';
import { analyticsService } from '../services/analyticsService';
import type { AnalyticsResponse } from '../types/api';

ChartJS.register(CategoryScale, LinearScale, BarElement, ArcElement, LineElement, PointElement, Tooltip, Legend);

const cardClass = 'rounded-[28px] border border-sky-400/10 bg-slate-950/70 p-5 shadow-[0_24px_70px_rgba(0,0,0,0.35)] backdrop-blur-2xl';

export const AnalyticsPage = () => {
  const [analytics, setAnalytics] = useState<AnalyticsResponse | null>(null);

  useEffect(() => {
    analyticsService.getAnalytics().then(setAnalytics);
  }, []);

  const riskLabels = useMemo(() => Object.keys(analytics?.averageRiskByTransport ?? {}), [analytics]);
  const riskValues = useMemo(() => Object.values(analytics?.averageRiskByTransport ?? {}), [analytics]);
  const statusBreakdown = analytics?.statusBreakdown ?? [];
  const lossRatioProxy = analytics && analytics.totalInsuredValue > 0 ? analytics.totalPremiumCollected / analytics.totalInsuredValue : 0;

  if (!analytics) {
    return <div className="text-sm text-slate-400">Loading analytics...</div>;
  }

  return (
    <div className="space-y-6">
      <section className={cardClass}>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-[10px] uppercase tracking-[0.24em] text-sky-300">Portfolio intelligence</p>
            <h2 className="mt-2 text-3xl font-semibold text-white">Analytics</h2>
          </div>
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-300/20 bg-emerald-300/10 px-3 py-1 text-[10px] uppercase tracking-[0.18em] text-emerald-200">
            <Activity className="h-3.5 w-3.5" />
            Live model metrics
          </div>
        </div>

        <div className="mt-6 grid gap-3 md:grid-cols-4">
          <article className="rounded-2xl border border-slate-700/50 bg-white/5 p-4">
            <ShieldCheck className="h-5 w-5 text-lime-300" />
            <p className="mt-3 text-[10px] uppercase tracking-[0.18em] text-slate-400">Active policies</p>
            <p className="mt-2 text-2xl font-semibold text-white">{analytics.totalActivePolicies.toLocaleString()}</p>
          </article>
          <article className="rounded-2xl border border-slate-700/50 bg-white/5 p-4">
            <BadgeDollarSign className="h-5 w-5 text-sky-300" />
            <p className="mt-3 text-[10px] uppercase tracking-[0.18em] text-slate-400">Insured value</p>
            <p className="mt-2 text-2xl font-semibold text-white">${analytics.totalInsuredValue.toLocaleString()}</p>
          </article>
          <article className="rounded-2xl border border-slate-700/50 bg-white/5 p-4">
            <TrendingUp className="h-5 w-5 text-cyan-200" />
            <p className="mt-3 text-[10px] uppercase tracking-[0.18em] text-slate-400">Premium collected</p>
            <p className="mt-2 text-2xl font-semibold text-white">${analytics.totalPremiumCollected.toLocaleString()}</p>
          </article>
          <article className="rounded-2xl border border-slate-700/50 bg-white/5 p-4">
            <Gauge className="h-5 w-5 text-amber-300" />
            <p className="mt-3 text-[10px] uppercase tracking-[0.18em] text-slate-400">Average risk</p>
            <p className="mt-2 text-2xl font-semibold text-white">{analytics.averageRiskScore != null ? `${Math.round(analytics.averageRiskScore * 100)}%` : '-'}</p>
          </article>
        </div>
      </section>

      <section className={cardClass}>
        <div className="grid gap-4 lg:grid-cols-3">
          <div>
            <p className="text-[10px] uppercase tracking-[0.22em] text-sky-300">Portfolio action summary</p>
            <h3 className="mt-2 text-xl font-semibold text-white">
              {(analytics.averageRiskScore ?? 0) >= 0.55 ? 'Review appetite and limits' : 'Portfolio within operating range'}
            </h3>
            <p className="mt-2 text-sm leading-6 text-slate-300">
              Use exposure, premium yield, and high-risk concentration to decide where to adjust pricing, capacity, or referral rules.
            </p>
          </div>
          <div className="rounded-lg border border-slate-700/50 bg-[#021224]/80 p-4">
            <CircleDollarSign className="h-5 w-5 text-sky-300" />
            <p className="mt-3 text-[10px] uppercase tracking-[0.16em] text-slate-400">Premium yield</p>
            <p className="mt-2 text-xl font-semibold text-white">{`${(lossRatioProxy * 100).toFixed(2)}%`}</p>
            <p className="mt-1 text-xs text-slate-500">Premium over insured exposure</p>
          </div>
          <div className="rounded-lg border border-slate-700/50 bg-[#021224]/80 p-4">
            <ShieldAlert className="h-5 w-5 text-amber-300" />
            <p className="mt-3 text-[10px] uppercase tracking-[0.16em] text-slate-400">High risk cases</p>
            <p className="mt-2 text-xl font-semibold text-white">{(analytics.highRiskCount ?? 0).toLocaleString()}</p>
            <p className="mt-1 text-xs text-slate-500">Requests requiring close underwriting attention</p>
          </div>
        </div>
      </section>

      <div className="grid gap-5 xl:grid-cols-2">
        <section className={cardClass}>
          <h3 className="text-base font-semibold uppercase tracking-[0.08em] text-white">Average Risk By Transport</h3>
          <div className="mt-4 h-72">
            <Bar
              data={{
                labels: riskLabels,
                datasets: [{ label: 'Risk', data: riskValues, backgroundColor: '#7bd1fa' }],
              }}
              options={{
                maintainAspectRatio: false,
                plugins: { legend: { display: false } },
                scales: {
                  x: { ticks: { color: '#9eabc7' }, grid: { color: 'rgba(105,118,143,0.12)' } },
                  y: { ticks: { color: '#9eabc7' }, grid: { color: 'rgba(105,118,143,0.12)' } },
                },
              }}
            />
          </div>
        </section>

        <section className={cardClass}>
          <h3 className="text-base font-semibold uppercase tracking-[0.08em] text-white">Portfolio Status Flow</h3>
          <div className="mt-4 h-72">
            <Line
              data={{
                labels: analytics.incidentTrend.map((point) => point.label),
                datasets: [
                  {
                    label: 'Incidents',
                    data: analytics.incidentTrend.map((point) => point.value),
                    borderColor: '#81ecff',
                    backgroundColor: 'rgba(129, 236, 255, 0.14)',
                    tension: 0.35,
                  },
                ],
              }}
              options={{
                maintainAspectRatio: false,
                plugins: { legend: { display: false } },
                scales: {
                  x: { ticks: { color: '#9eabc7' }, grid: { color: 'rgba(105,118,143,0.12)' } },
                  y: { ticks: { color: '#9eabc7' }, grid: { color: 'rgba(105,118,143,0.12)' } },
                },
              }}
            />
          </div>
        </section>
      </div>

      {statusBreakdown.length > 0 && (
        <section className={cardClass}>
          <h3 className="text-base font-semibold uppercase tracking-[0.08em] text-white">Status Breakdown</h3>
          <div className="mt-4 grid gap-3 md:grid-cols-4">
            {statusBreakdown.map((item) => (
              <article key={item.label} className="rounded-lg border border-slate-700/50 bg-[#021224]/80 p-4">
                <p className="text-[10px] uppercase tracking-[0.16em] text-slate-400">{item.label}</p>
                <p className="mt-2 text-2xl font-semibold text-white">{item.value.toLocaleString()}</p>
              </article>
            ))}
          </div>
        </section>
      )}

      {analytics.modelAccuracyTrend && (
        <section className={cardClass}>
          <h3 className="text-base font-semibold uppercase tracking-[0.08em] text-white">Risk Quality Mix</h3>
          <div className="mt-4 h-72">
            <Doughnut
              data={{
                labels: analytics.modelAccuracyTrend.map((point) => point.label),
                datasets: [
                  {
                    data: analytics.modelAccuracyTrend.map((point) => point.value),
                    backgroundColor: ['#7bd1fa', '#81ecff', '#8cf18a', '#f59e0b', '#f87171', '#98cbff'],
                    borderWidth: 0,
                  },
                ],
              }}
              options={{
                maintainAspectRatio: false,
                cutout: '65%',
                plugins: { legend: { position: 'right', labels: { color: '#9eabc7' } } },
              }}
            />
          </div>
        </section>
      )}
    </div>
  );
};
