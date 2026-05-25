import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArcElement,
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Legend,
  LinearScale,
  Tooltip,
} from 'chart.js';
import { Bar, Doughnut } from 'react-chartjs-2';
import { FileText, Globe2, ShieldCheck, TrendingUp } from 'lucide-react';
import { Component as InteractiveGlobe } from '@/components/ui/interactive-globe';
import { contractsService } from '../services/contractsService';
import type { ContractItem } from '../types/api';

ChartJS.register(CategoryScale, LinearScale, BarElement, ArcElement, Tooltip, Legend);

const cardClass = 'rounded-[28px] border border-sky-400/10 bg-slate-950/70 shadow-[0_24px_70px_rgba(0,0,0,0.35)] backdrop-blur-2xl';
const statusPalette: Record<ContractItem['status'], string> = {
  active: '#8cf18a',
  pending: '#7bd1fa',
  assessed: '#81ecff',
  expired: '#f59e0b',
  cancelled: '#f87171',
};

export const ContractsPage = () => {
  const [contracts, setContracts] = useState<ContractItem[]>([]);

  useEffect(() => {
    contractsService.getContracts().then(setContracts);
  }, []);

  const onOpenPdf = async (id: string) => {
    const url = await contractsService.getContractPdf(id);
    if (url) {
      window.open(url, '_blank', 'noopener,noreferrer');
    }
  };

  const totalPremium = useMemo(() => contracts.reduce((sum, contract) => sum + contract.premiumPaid, 0), [contracts]);
  const activeCount = useMemo(() => contracts.filter((contract) => contract.status === 'active').length, [contracts]);
  const expiredCount = useMemo(() => contracts.filter((contract) => contract.status === 'expired').length, [contracts]);
  const cancelledCount = useMemo(() => contracts.filter((contract) => contract.status === 'cancelled').length, [contracts]);
  const pendingCount = useMemo(() => contracts.filter((contract) => contract.status === 'pending' || contract.status === 'assessed').length, [contracts]);
  const totalExposure = useMemo(() => contracts.reduce((sum, contract) => sum + (contract.cargoValue ?? 0), 0), [contracts]);

  const statusData = useMemo(
    () => ({
      labels: ['Active', 'Pending', 'Expired', 'Cancelled'],
      datasets: [
        {
          data: [activeCount, pendingCount, expiredCount, cancelledCount],
          backgroundColor: ['#8cf18a', '#7bd1fa', '#f59e0b', '#f87171'],
          borderWidth: 0,
        },
      ],
    }),
    [activeCount, pendingCount, expiredCount, cancelledCount],
  );

  const premiumData = useMemo(
    () => ({
      labels: contracts.map((contract) => contract.policyNumber),
      datasets: [
        {
          label: 'Premium paid',
          data: contracts.map((contract) => contract.premiumPaid),
          backgroundColor: contracts.map((_, index) => ['#7bd1fa', '#81ecff', '#8cf18a', '#f59e0b', '#f87171'][index % 5]),
        },
      ],
    }),
    [contracts],
  );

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
          <div className="relative grid gap-6 xl:grid-cols-[1fr_0.95fr]">
            <div className="space-y-5">
              <div className="inline-flex items-center gap-2 rounded-full border border-emerald-300/20 bg-emerald-300/10 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-emerald-200">
                <span className="h-1.5 w-1.5 rounded-full bg-lime-300" />
                Contract portfolio
              </div>
              <div className="space-y-2">
                <p className="text-[10px] uppercase tracking-[0.24em] text-slate-400">Policy management</p>
                <h2 className="text-3xl font-semibold tracking-tight text-white md:text-4xl">Contracts</h2>
                <p className="max-w-2xl text-sm leading-6 text-slate-300 md:text-base">
                  Track approved coverage, pending policy work, premium adequacy, and exposure concentration across transport contracts.
                </p>
              </div>

              <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                <article className="rounded-2xl border border-slate-700/50 bg-white/5 p-4 backdrop-blur-xl">
                  <p className="text-[10px] uppercase tracking-[0.18em] text-slate-400">Total contracts</p>
                  <p className="mt-2 text-2xl font-semibold text-white">{contracts.length}</p>
                </article>
                <article className="rounded-2xl border border-slate-700/50 bg-white/5 p-4 backdrop-blur-xl">
                  <p className="text-[10px] uppercase tracking-[0.18em] text-slate-400">Active coverage</p>
                  <p className="mt-2 text-2xl font-semibold text-white">{activeCount}</p>
                </article>
                <article className="rounded-2xl border border-slate-700/50 bg-white/5 p-4 backdrop-blur-xl">
                  <p className="text-[10px] uppercase tracking-[0.18em] text-slate-400">Premium volume</p>
                  <p className="mt-2 text-2xl font-semibold text-white">${totalPremium.toLocaleString()}</p>
                </article>
                <article className="rounded-2xl border border-slate-700/50 bg-white/5 p-4 backdrop-blur-xl">
                  <p className="text-[10px] uppercase tracking-[0.18em] text-slate-400">Insured exposure</p>
                  <p className="mt-2 text-2xl font-semibold text-white">${totalExposure.toLocaleString()}</p>
                </article>
              </div>

              <div className="rounded-[24px] border border-slate-700/40 bg-[#03132a]/75 p-4">
                <div className="mb-3 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.18em] text-slate-400">Portfolio map</p>
                    <p className="text-sm text-slate-200">Coverage footprint and route visibility</p>
                  </div>
                  <Globe2 className="h-4 w-4 text-sky-300" />
                </div>
                <div className="relative min-h-[290px] overflow-hidden rounded-[20px] border border-slate-700/40 bg-[#021224]">
                  <InteractiveGlobe
                    size={470}
                    dotColor="rgba(123, 209, 250, ALPHA)"
                    arcColor="rgba(123, 209, 250, 0.34)"
                    markerColor="rgba(129, 236, 255, 1)"
                    className="mx-auto"
                  />
                  <div className="absolute left-4 top-4 rounded-2xl border border-emerald-300/20 bg-emerald-300/10 px-3 py-2 backdrop-blur-sm">
                    <p className="text-[9px] uppercase tracking-[0.18em] text-emerald-200">Coverage</p>
                    <p className="mt-1 text-sm font-medium text-white">Global portfolio</p>
                  </div>
                  <div className="absolute bottom-4 right-4 rounded-2xl border border-sky-300/20 bg-sky-300/10 px-3 py-2 backdrop-blur-sm">
                    <p className="text-[9px] uppercase tracking-[0.18em] text-sky-200">Premium flow</p>
                    <p className="mt-1 text-sm font-medium text-white">${totalPremium.toLocaleString()}</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="grid gap-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="rounded-[24px] border border-slate-700/40 bg-[#03132a]/70 p-4">
                  <div className="mb-3 flex items-center justify-between">
                    <div>
                      <p className="text-[10px] uppercase tracking-[0.18em] text-slate-400">Status mix</p>
                      <p className="text-sm text-slate-200">Contract lifecycle distribution</p>
                    </div>
                    <ShieldCheck className="h-4 w-4 text-lime-300" />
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

                <div className="rounded-[24px] border border-slate-700/40 bg-[#03132a]/70 p-4">
                  <div className="mb-3 flex items-center justify-between">
                    <div>
                      <p className="text-[10px] uppercase tracking-[0.18em] text-slate-400">Premium spread</p>
                      <p className="text-sm text-slate-200">Premium paid per policy</p>
                    </div>
                    <TrendingUp className="h-4 w-4 text-sky-300" />
                  </div>
                  <div className="h-64">
                    <Bar
                      data={premiumData}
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
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                {(['active', 'pending', 'assessed', 'expired', 'cancelled'] as const).map((status) => (
                  <article key={status} className="rounded-2xl border border-slate-700/50 bg-white/5 p-4 backdrop-blur-xl">
                    <p className="text-[10px] uppercase tracking-[0.18em] text-slate-400">{status}</p>
                    <p className="mt-2 text-2xl font-semibold text-white">{contracts.filter((contract) => contract.status === status).length}</p>
                    <p className="mt-1 text-xs text-slate-500">portfolio count</p>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </div>
      </motion.section>

      <motion.section
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, delay: 0.05 }}
        className={cardClass}
      >
        <div className="border-b border-sky-400/10 p-4 md:p-5">
          <h3 className="text-base font-semibold uppercase tracking-[0.08em] text-white">Contracts table</h3>
          <p className="mt-1 text-xs uppercase tracking-[0.16em] text-slate-400">Review request-backed contracts and generate policy PDFs</p>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-[980px] w-full text-left text-sm">
            <thead className="bg-[#03132a]/85 text-[10px] uppercase tracking-[0.14em] text-slate-400">
              <tr>
                <th className="px-4 py-4">Policy</th>
                <th className="px-4 py-4">Status</th>
                <th className="px-4 py-4">Coverage</th>
                <th className="px-4 py-4">Route</th>
                <th className="px-4 py-4">Exposure</th>
                <th className="px-4 py-4">Premium</th>
                <th className="px-4 py-4">Valid from</th>
                <th className="px-4 py-4">Valid to</th>
                <th className="px-4 py-4" />
              </tr>
            </thead>
            <tbody>
              {contracts.map((contract) => (
                <tr key={contract.id} className="border-t border-slate-800/70 text-slate-300 transition hover:bg-white/5">
                  <td className="px-4 py-4 font-mono text-xs text-sky-300">{contract.policyNumber}</td>
                  <td className="px-4 py-4">
                    <span
                      className="rounded-full border px-2.5 py-1 text-[10px] uppercase tracking-[0.12em]"
                      style={{
                        borderColor: `${statusPalette[contract.status]}40`,
                        backgroundColor: `${statusPalette[contract.status]}15`,
                        color: statusPalette[contract.status],
                      }}
                    >
                      {contract.status}
                    </span>
                  </td>
                  <td className="px-4 py-4 text-slate-200">{contract.coverage}</td>
                  <td className="px-4 py-4 text-slate-400">{contract.route ?? '-'}</td>
                  <td className="px-4 py-4 text-slate-200">${(contract.cargoValue ?? 0).toLocaleString()}</td>
                  <td className="px-4 py-4 text-slate-200">${contract.premiumPaid.toLocaleString()}</td>
                  <td className="px-4 py-4 text-xs text-slate-500">{new Date(contract.validFrom).toLocaleDateString()}</td>
                  <td className="px-4 py-4 text-xs text-slate-500">{new Date(contract.validTo).toLocaleDateString()}</td>
                  <td className="px-4 py-4">
                    <button
                      type="button"
                      onClick={() => onOpenPdf(contract.id)}
                      className="inline-flex items-center gap-1 rounded-full border border-sky-300/20 bg-sky-300/10 px-3 py-1.5 text-[10px] uppercase tracking-[0.12em] text-sky-200 transition hover:border-sky-300/40 hover:bg-sky-300/15"
                    >
                      PDF
                      <FileText className="h-3 w-3" />
                    </button>
                  </td>
                </tr>
              ))}
              {contracts.length === 0 && (
                <tr>
                  <td colSpan={9} className="px-4 py-6 text-sm text-slate-400">
                    No contracts available.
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
