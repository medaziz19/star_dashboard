import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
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
import { ArrowRight, Filter, Globe2, TrendingUp } from 'lucide-react';
import { Component as InteractiveGlobe } from '@/components/ui/interactive-globe';
import { requestsService, type RequestFilters } from '../services/requestsService';
import type { InsuranceRequest, RequestStatus } from '../types/api';

ChartJS.register(CategoryScale, LinearScale, BarElement, ArcElement, Tooltip, Legend);

const statusPalette: Record<RequestStatus, string> = {
  pending: '#f59e0b',
  assessed: '#7bd1fa',
  approved: '#81ecff',
  rejected: '#f87171',
  active: '#8cf18a',
};

const cardClass = 'rounded-[28px] border border-sky-400/10 bg-slate-950/70 shadow-[0_24px_70px_rgba(0,0,0,0.35)] backdrop-blur-2xl';

const formatCurrency = (value: number) =>
  new Intl.NumberFormat('fr-TN', { style: 'currency', currency: 'TND', maximumFractionDigits: 0 }).format(value);

const formatRiskPercent = (score?: number) => {
  if (score === undefined || score === null) {
    return '—';
  }
  return `${Math.round(score * 100)}%`;
};

export const RequestsPage = () => {
  const [requests, setRequests] = useState<InsuranceRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [pageIndex, setPageIndex] = useState(0);
  const [pageSize] = useState(8);
  const [filters, setFilters] = useState({
    status: '' as RequestStatus | '',
    transportType: '',
    fromDate: '',
    toDate: '',
  });
  const [appliedFilters, setAppliedFilters] = useState<RequestFilters>({});

  useEffect(() => {
    let isActive = true;

    requestsService
      .getRequests(appliedFilters)
      .then((data) => {
        if (isActive) {
          setRequests(data);
        }
      })
      .catch(() => {
        if (isActive) {
          setRequests([]);
        }
      })
      .finally(() => {
        if (isActive) {
          setLoading(false);
        }
      });

    return () => {
      isActive = false;
    };
  }, [appliedFilters]);

  const statusCounts = useMemo(
    () =>
      requests.reduce<Record<RequestStatus, number>>(
        (accumulator, request) => {
          accumulator[request.status] += 1;
          return accumulator;
        },
        { pending: 0, assessed: 0, approved: 0, rejected: 0, active: 0 },
      ),
    [requests],
  );

  const transportCounts = useMemo(
    () =>
      requests.reduce<Record<string, number>>((accumulator, request) => {
        accumulator[request.transportType] = (accumulator[request.transportType] ?? 0) + 1;
        return accumulator;
      }, {}),
    [requests],
  );

  const totalExposure = useMemo(() => requests.reduce((sum, request) => sum + request.cargoValue, 0), [requests]);

  const riskAwareCount = useMemo(
    () => requests.filter((request) => request.riskAssessment && request.riskAssessment.riskScore >= 0.7).length,
    [requests],
  );

  const statusData = useMemo(
    () => ({
      labels: ['Pending', 'Assessed', 'Approved', 'Rejected', 'Active'],
      datasets: [
        {
          data: Object.values(statusCounts),
          backgroundColor: ['#f59e0b', '#7bd1fa', '#81ecff', '#f87171', '#8cf18a'],
          borderWidth: 0,
        },
      ],
    }),
    [statusCounts],
  );

  const transportData = useMemo(
    () => ({
      labels: Object.keys(transportCounts),
      datasets: [
        {
          label: 'Requests',
          data: Object.values(transportCounts),
          backgroundColor: '#7bd1fa',
        },
      ],
    }),
    [transportCounts],
  );

  const topRequests = useMemo(
    () => [...requests].sort((left, right) => right.cargoValue - left.cargoValue).slice(0, 3),
    [requests],
  );

  const paginatedRequests = useMemo(
    () => requests.slice(pageIndex * pageSize, pageIndex * pageSize + pageSize),
    [pageIndex, pageSize, requests],
  );

  const totalPages = Math.max(1, Math.ceil(requests.length / pageSize));

  const applyFilters = () => {
    setLoading(true);
    setAppliedFilters({
      status: filters.status,
      transportType: filters.transportType,
      fromDate: filters.fromDate,
      toDate: filters.toDate,
    });
    setPageIndex(0);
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
          <div className="relative grid gap-6 xl:grid-cols-[1.05fr_0.95fr]">
            <div className="space-y-5">
              <div className="inline-flex items-center gap-2 rounded-full border border-emerald-300/20 bg-emerald-300/10 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-emerald-200">
                <span className="h-1.5 w-1.5 rounded-full bg-lime-300" />
                Live request intake
              </div>
              <div className="space-y-2">
                <p className="text-[10px] uppercase tracking-[0.24em] text-slate-400">Underwriting operations</p>
                <h2 className="text-3xl font-semibold tracking-tight text-white md:text-4xl">Insurance Requests</h2>
                <p className="max-w-2xl text-sm leading-6 text-slate-300 md:text-base">
                  Review incoming cargo requests through the same 21st-inspired glass surface used across the dashboard.
                  Combine risk, route, and transport signals before opening the detailed file.
                </p>
              </div>

              <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                <article className="rounded-2xl border border-slate-700/50 bg-white/5 p-4 backdrop-blur-xl">
                  <p className="text-[10px] uppercase tracking-[0.18em] text-slate-400">Total queue</p>
                  <p className="mt-2 text-2xl font-semibold text-white">{requests.length}</p>
                </article>
                <article className="rounded-2xl border border-slate-700/50 bg-white/5 p-4 backdrop-blur-xl">
                  <p className="text-[10px] uppercase tracking-[0.18em] text-slate-400">Cargo exposure</p>
                  <p className="mt-2 text-2xl font-semibold text-white">{formatCurrency(totalExposure)}</p>
                </article>
                <article className="rounded-2xl border border-slate-700/50 bg-white/5 p-4 backdrop-blur-xl">
                  <p className="text-[10px] uppercase tracking-[0.18em] text-slate-400">High risk</p>
                  <p className="mt-2 text-2xl font-semibold text-white">{riskAwareCount}</p>
                </article>
                <article className="rounded-2xl border border-slate-700/50 bg-white/5 p-4 backdrop-blur-xl">
                  <p className="text-[10px] uppercase tracking-[0.18em] text-slate-400">Page</p>
                  <p className="mt-2 text-2xl font-semibold text-white">{pageIndex + 1}</p>
                </article>
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                {topRequests.map((request) => (
                  <article key={request.id} className="rounded-2xl border border-sky-400/10 bg-[#03132a]/75 p-4 text-sm text-slate-300">
                    <p className="text-[10px] uppercase tracking-[0.16em] text-slate-500">Top exposure</p>
                    <p className="mt-2 font-medium text-white">{request.clientName ?? request.id}</p>
                    <p className="mt-1 text-slate-400">
                      {formatCurrency(request.cargoValue)} · {request.transportType}
                    </p>
                  </article>
                ))}
              </div>
            </div>

            <div className="grid gap-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="rounded-[24px] border border-slate-700/40 bg-[#03132a]/70 p-4">
                  <div className="mb-3 flex items-center justify-between">
                    <div>
                      <p className="text-[10px] uppercase tracking-[0.18em] text-slate-400">Status mix</p>
                      <p className="text-sm text-slate-200">Queue distribution</p>
                    </div>
                    <Filter className="h-4 w-4 text-sky-300" />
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
                      <p className="text-[10px] uppercase tracking-[0.18em] text-slate-400">Transport flow</p>
                      <p className="text-sm text-slate-200">Requests by mode</p>
                    </div>
                    <TrendingUp className="h-4 w-4 text-lime-300" />
                  </div>
                  <div className="h-64">
                    <Bar
                      data={transportData}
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

              <div className="rounded-[24px] border border-slate-700/40 bg-[#03132a]/70 p-4">
                <div className="mb-3 flex items-center justify-between">
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.18em] text-slate-400">Route map</p>
                    <p className="text-sm text-slate-200">Geographic pressure around the request pipeline</p>
                  </div>
                  <Globe2 className="h-4 w-4 text-sky-300" />
                </div>
                <div className="relative min-h-[220px] overflow-hidden rounded-[20px] border border-slate-700/40 bg-[#021224]">
                  <InteractiveGlobe
                    size={420}
                    dotColor="rgba(123, 209, 250, ALPHA)"
                    arcColor="rgba(123, 209, 250, 0.34)"
                    markerColor="rgba(129, 236, 255, 1)"
                    className="mx-auto"
                  />
                  <div className="absolute bottom-4 left-4 rounded-2xl border border-sky-300/20 bg-sky-300/10 px-3 py-2 backdrop-blur-sm">
                    <p className="text-[9px] uppercase tracking-[0.18em] text-sky-200">Signal</p>
                    <p className="mt-1 text-sm font-medium text-white">Global route visibility</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </motion.section>

      <motion.section
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, delay: 0.05 }}
        className={`${cardClass} p-4 md:p-5`}
      >
        <div className="grid grid-cols-1 gap-3 lg:grid-cols-5">
          <select
            value={filters.status}
            onChange={(event) => setFilters((prev) => ({ ...prev, status: event.target.value as RequestStatus | '' }))}
            className="rounded-2xl border border-slate-700/60 bg-[#021224] px-3 py-3 text-sm text-slate-100 outline-none transition focus:border-sky-300/40"
          >
            <option value="">All Status</option>
            <option value="pending">Pending</option>
            <option value="assessed">Assessed</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
            <option value="active">Active</option>
          </select>
          <input
            value={filters.transportType}
            onChange={(event) => setFilters((prev) => ({ ...prev, transportType: event.target.value }))}
            placeholder="Transport type"
            className="rounded-2xl border border-slate-700/60 bg-[#021224] px-3 py-3 text-sm text-slate-100 outline-none transition placeholder:text-slate-500 focus:border-sky-300/40"
          />
          <input
            type="date"
            value={filters.fromDate}
            onChange={(event) => setFilters((prev) => ({ ...prev, fromDate: event.target.value }))}
            className="rounded-2xl border border-slate-700/60 bg-[#021224] px-3 py-3 text-sm text-slate-100 outline-none transition focus:border-sky-300/40"
          />
          <input
            type="date"
            value={filters.toDate}
            onChange={(event) => setFilters((prev) => ({ ...prev, toDate: event.target.value }))}
            className="rounded-2xl border border-slate-700/60 bg-[#021224] px-3 py-3 text-sm text-slate-100 outline-none transition focus:border-sky-300/40"
          />
          <button
            type="button"
            onClick={applyFilters}
            className="inline-flex items-center justify-center gap-2 rounded-2xl bg-[#6de36c] px-4 py-3 text-sm font-semibold text-[#04180c] transition hover:bg-[#8cf18a]"
          >
            Apply Filters
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </motion.section>

      <motion.section
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, delay: 0.1 }}
        className={cardClass}
      >
        <div className="border-b border-sky-400/10 p-4 md:p-5">
          <h3 className="text-base font-semibold uppercase tracking-[0.08em] text-white">Request Queue</h3>
          <p className="mt-1 text-xs uppercase tracking-[0.16em] text-slate-400">Open, inspect, and route underwriting requests</p>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-[980px] w-full text-left text-sm">
            <thead className="bg-[#03132a]/85 text-[10px] uppercase tracking-[0.14em] text-slate-400">
              <tr>
                <th className="px-4 py-4">ID</th>
                <th className="px-4 py-4">Client</th>
                <th className="px-4 py-4">Transport</th>
                <th className="px-4 py-4">Status</th>
                <th className="px-4 py-4">Cargo Value</th>
                <th className="px-4 py-4">Risk</th>
                <th className="px-4 py-4">Created</th>
                <th className="px-4 py-4" />
              </tr>
            </thead>
            <tbody>
              {!loading &&
                paginatedRequests.map((request) => (
                  <tr key={request.id} className="border-t border-slate-800/70 text-slate-300 transition hover:bg-white/5">
                    <td className="px-4 py-4 font-mono text-xs text-sky-300">{request.id}</td>
                    <td className="px-4 py-4 text-slate-200">{request.clientName ?? 'N/A'}</td>
                    <td className="px-4 py-4 text-slate-400">{request.transportType}</td>
                    <td className="px-4 py-4">
                      <span
                        className="rounded-full border px-2.5 py-1 text-[10px] uppercase tracking-[0.12em]"
                        style={{
                          borderColor: `${statusPalette[request.status]}40`,
                          backgroundColor: `${statusPalette[request.status]}15`,
                          color: statusPalette[request.status],
                        }}
                      >
                        {request.status}
                      </span>
                    </td>
                    <td className="px-4 py-4 text-slate-200">{formatCurrency(request.cargoValue)}</td>
                    <td className="px-4 py-4 text-slate-400">
                      {request.riskAssessment
                        ? `${request.riskAssessment.riskCategory} · ${formatRiskPercent(request.riskAssessment.riskScore)}`
                        : '—'}
                    </td>
                    <td className="px-4 py-4 text-xs text-slate-500">
                      {request.createdAt ? new Date(request.createdAt).toLocaleDateString() : '-'}
                    </td>
                    <td className="px-4 py-4">
                      <Link
                        to={`/requests/${request.id}`}
                        className="inline-flex items-center gap-1 rounded-full border border-sky-300/20 bg-sky-300/10 px-3 py-1.5 text-[10px] uppercase tracking-[0.12em] text-sky-200 transition hover:border-sky-300/40 hover:bg-sky-300/15"
                      >
                        Open
                        <ArrowRight className="h-3 w-3" />
                      </Link>
                    </td>
                  </tr>
                ))}
              {loading && (
                <tr>
                  <td colSpan={8} className="px-4 py-6 text-sm text-slate-400">
                    Loading requests...
                  </td>
                </tr>
              )}
              {!loading && requests.length === 0 && (
                <tr>
                  <td colSpan={8} className="px-4 py-6 text-sm text-slate-400">
                    No requests match the current filter set.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="flex items-center justify-between border-t border-sky-400/10 px-4 py-4 md:px-5">
          <p className="text-xs uppercase tracking-[0.14em] text-slate-500">
            Page {pageIndex + 1} of {totalPages}
          </p>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={pageIndex === 0}
              onClick={() => setPageIndex((prev) => Math.max(0, prev - 1))}
              className="rounded-full border border-slate-700/60 bg-[#021224] px-4 py-2 text-xs uppercase tracking-[0.12em] text-slate-300 transition hover:bg-white/5 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Previous
            </button>
            <button
              type="button"
              disabled={pageIndex + 1 >= totalPages}
              onClick={() => setPageIndex((prev) => Math.min(totalPages - 1, prev + 1))}
              className="rounded-full border border-slate-700/60 bg-[#021224] px-4 py-2 text-xs uppercase tracking-[0.12em] text-slate-300 transition hover:bg-white/5 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      </motion.section>
    </div>
  );
};
