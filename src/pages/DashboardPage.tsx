import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Radar,
  Search,
  Ship,
  Timer,
  Truck,
  Plane,
} from 'lucide-react';
import {
  ArcElement,
  CategoryScale,
  Chart as ChartJS,
  Filler,
  Legend,
  LineElement,
  LinearScale,
  PointElement,
  Tooltip,
} from 'chart.js';
import { Doughnut, Line } from 'react-chartjs-2';
import { Link } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { CommandCenterHero } from '@/components/dashboard/CommandCenterHero';
import { riskZonesService, type GdeltRiskZone } from '@/services/riskZonesService';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  ArcElement,
  Tooltip,
  Legend,
  Filler,
);

type ClaimStatus = 'verified' | 'pending' | 'flagged' | 'rejected';

interface ClaimRow {
  id: string;
  policy: string;
  claimant: string;
  amount: number;
  region: string;
  transport: 'Maritime' | 'Aviation' | 'Ground' | 'Rail';
  status: ClaimStatus;
  date: string;
}

const claimsData: ClaimRow[] = [
  {
    id: 'CLM-2024-0892',
    policy: 'POL-M-4402',
    claimant: 'Oceanic Freight Ltd',
    amount: 485000,
    region: 'North Atlantic',
    transport: 'Maritime',
    status: 'flagged',
    date: '2 hours ago',
  },
  {
    id: 'CLM-2024-0891',
    policy: 'POL-A-1183',
    claimant: 'SkyBridge Cargo',
    amount: 125000,
    region: 'Europe',
    transport: 'Aviation',
    status: 'pending',
    date: '4 hours ago',
  },
  {
    id: 'CLM-2024-0890',
    policy: 'POL-R-9921',
    claimant: 'TransRail GmbH',
    amount: 67000,
    region: 'Europe',
    transport: 'Rail',
    status: 'verified',
    date: '6 hours ago',
  },
  {
    id: 'CLM-2024-0889',
    policy: 'POL-M-4398',
    claimant: 'Pacific Shipping Co',
    amount: 920000,
    region: 'North America',
    transport: 'Maritime',
    status: 'pending',
    date: '8 hours ago',
  },
  {
    id: 'CLM-2024-0888',
    policy: 'POL-G-5543',
    claimant: 'FastTrack Logistics',
    amount: 34000,
    region: 'LATAM',
    transport: 'Ground',
    status: 'rejected',
    date: '12 hours ago',
  },
];

const formatRelativeTime = (value: string) => {
  const timestamp = new Date(value);
  if (Number.isNaN(timestamp.getTime())) {
    return 'Live';
  }

  const minutes = Math.max(0, Math.floor((Date.now() - timestamp.getTime()) / 60000));
  if (minutes < 1) return 'Just now';
  if (minutes < 60) return `${minutes}m ago`;

  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;

  const days = Math.floor(hours / 24);
  return `${days}d ago`;
};

export const DashboardPage = () => {
  const [query, setQuery] = useState('');
  const [gdeltAlerts, setGdeltAlerts] = useState<GdeltRiskZone[]>([]);
  const [alertsLoading, setAlertsLoading] = useState(true);
  const [alertsError, setAlertsError] = useState<string | null>(null);
  const { user } = useAuth();

  useEffect(() => {
    let isActive = true;

    const loadAlerts = async () => {
      setAlertsLoading(true);
      setAlertsError(null);

      try {
        const zones = await riskZonesService.getGdeltZones(3);
        if (isActive) {
          setGdeltAlerts(zones);
        }
      } catch (loadError) {
        if (isActive) {
          setAlertsError(loadError instanceof Error ? loadError.message : 'Unable to load live GDELT alerts');
          setGdeltAlerts([]);
        }
      } finally {
        if (isActive) {
          setAlertsLoading(false);
        }
      }
    };

    void loadAlerts();

    return () => {
      isActive = false;
    };
  }, []);

  const filteredClaims = useMemo(
    () =>
      claimsData.filter(
        (claim) =>
          claim.id.toLowerCase().includes(query.toLowerCase()) ||
          claim.claimant.toLowerCase().includes(query.toLowerCase()) ||
          claim.policy.toLowerCase().includes(query.toLowerCase()),
      ),
    [query],
  );

  const alertCountLabel = alertsLoading
    ? 'Loading...'
    : `${gdeltAlerts.length || 0} Critical${alertsError ? ' · fallback' : ''}`;

  return (
    <div className="space-y-6">
      <CommandCenterHero userName={user?.name ?? user?.email ?? 'Administrator'} />

      <section className="rounded-xl border border-sky-400/10 bg-[#071a33]/70 p-5 backdrop-blur-xl">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h3 className="font-headline text-base font-semibold uppercase tracking-[0.07em] text-white">Alerts and Recommendations</h3>
            <p className="text-[10px] uppercase tracking-[0.14em] text-slate-400">High priority events</p>
          </div>
          <span className="rounded-full border border-red-300/30 bg-red-300/10 px-3 py-1 text-[10px] uppercase tracking-[0.13em] text-red-200">
            {alertCountLabel}
          </span>
        </div>
        {alertsError ? <p className="mb-3 text-xs text-amber-200">{alertsError}</p> : null}
        {!alertsLoading && gdeltAlerts.length === 0 ? (
          <div className="rounded-lg border border-slate-700/40 bg-[#03132a]/80 p-3 text-sm text-slate-400">
            No live GDELT alerts are available right now.
          </div>
        ) : null}
        <div className="grid grid-cols-1 gap-3 lg:grid-cols-3">
          {gdeltAlerts.map((alert) => (
            <article key={alert.id} className="group rounded-lg border border-slate-700/40 bg-[#03132a]/80 overflow-hidden transition hover:border-sky-300/30 hover:bg-[#061a31]">
              {alert.articleImage && (
                <div className="relative h-48 w-full overflow-hidden bg-slate-900/50">
                  <img
                    src={alert.articleImage}
                    alt={alert.headline || alert.name}
                    loading="lazy"
                    className="h-full w-full object-cover transition duration-300 group-hover:scale-110 brightness-90 group-hover:brightness-100"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#03132a]/80 via-transparent to-transparent pointer-events-none" />
                </div>
              )}
              <div className="p-3">
                <div className="mb-1 flex items-start justify-between gap-3">
                <div>
                  <p className="text-[10px] uppercase tracking-[0.14em] text-sky-300">Live GDELT signal</p>
                  <p className="mt-1 text-sm font-semibold text-slate-100">{alert.headline ?? alert.name}</p>
                  <p className="mt-1 text-[10px] uppercase tracking-[0.12em] text-slate-500">
                    {alert.articleSource ?? alert.source}
                  </p>
                </div>
                <span className="text-[10px] uppercase tracking-[0.1em] text-slate-500">
                  {formatRelativeTime(alert.updatedAt)}
                </span>
              </div>
              <p className="mt-2 text-xs uppercase tracking-[0.11em] text-slate-400">
                {alert.origin} → {alert.destination}
              </p>
              <p className="mt-2 text-xs text-slate-300">{alert.articleSnippet ?? alert.driver}</p>
              <div className="mt-2 rounded-md border border-slate-700/40 bg-slate-950/30 p-2 text-xs text-slate-200">
                {alert.recommendation}
              </div>
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[10px] uppercase tracking-[0.1em] text-slate-500">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full border border-sky-300/20 bg-sky-300/10 px-2 py-1 text-sky-200">
                    Score {alert.score.toFixed(2)}
                  </span>
                  <span>
                    Tone {alert.gdeltNegativeTone.toFixed(2)} · Volume {alert.gdeltVolumeIndex.toFixed(2)} · Trend {alert.gdeltTrendIndex.toFixed(2)}
                  </span>
                </div>
                <Link
                  to={alert.articleUrl || '/risk-zones'}
                  target={alert.articleUrl ? '_blank' : undefined}
                  rel={alert.articleUrl ? 'noreferrer' : undefined}
                  className="inline-flex items-center rounded-full border border-sky-300/20 px-2 py-1 text-sky-200 transition group-hover:border-sky-300/40 group-hover:bg-sky-300/10"
                >
                  {alert.articleUrl ? 'Read article' : 'Open zone'}
                </Link>
              </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="rounded-xl border border-sky-400/10 bg-[#071a33]/70 backdrop-blur-xl">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-sky-400/10 p-4">
          <div>
            <h3 className="font-headline text-base font-semibold uppercase tracking-[0.07em] text-white">Claims Verification Queue</h3>
            <p className="text-[10px] uppercase tracking-[0.13em] text-slate-400">Operational claim review workflow</p>
          </div>
          <div className="relative w-full max-w-xs">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search claims"
              className="w-full rounded-lg border border-slate-700 bg-[#03132a] py-2 pl-10 pr-4 text-sm text-slate-100 outline-none ring-sky-300/30 transition focus:ring-2"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] text-left text-sm">
            <thead className="bg-[#03132a]/70 text-[10px] uppercase tracking-[0.13em] text-slate-400">
              <tr>
                <th className="px-4 py-3">Claim ID</th>
                <th className="px-4 py-3">Policy</th>
                <th className="px-4 py-3">Claimant</th>
                <th className="px-4 py-3">Amount</th>
                <th className="px-4 py-3">Region</th>
                <th className="px-4 py-3">Transport</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Submitted</th>
              </tr>
            </thead>
            <tbody>
              {filteredClaims.map((claim) => (
                <tr key={claim.id} className="border-t border-slate-800/70 text-slate-300 hover:bg-[#0a203c]/50">
                  <td className="px-4 py-3 font-mono text-xs text-sky-300">{claim.id}</td>
                  <td className="px-4 py-3 text-xs text-slate-400">{claim.policy}</td>
                  <td className="px-4 py-3 text-sm text-slate-200">{claim.claimant}</td>
                  <td className="px-4 py-3 text-sm text-slate-200">${claim.amount.toLocaleString()}</td>
                  <td className="px-4 py-3 text-sm text-slate-400">{claim.region}</td>
                  <td className="px-4 py-3 text-sm text-slate-400">
                    <span className="inline-flex items-center gap-1">
                      {claim.transport === 'Maritime' && <Ship className="h-3 w-3" />}
                      {claim.transport === 'Ground' && <Truck className="h-3 w-3" />}
                      {claim.transport === 'Aviation' && <Plane className="h-3 w-3" />}
                      {claim.transport === 'Rail' && <Timer className="h-3 w-3" />}
                      {claim.transport}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full border px-2 py-1 text-[10px] uppercase tracking-[0.12em] ${
                        claim.status === 'verified'
                          ? 'border-emerald-300/30 bg-emerald-300/10 text-emerald-200'
                          : claim.status === 'pending'
                            ? 'border-amber-300/30 bg-amber-300/10 text-amber-200'
                            : claim.status === 'flagged'
                              ? 'border-red-300/30 bg-red-300/10 text-red-200'
                              : 'border-slate-600 bg-slate-700/20 text-slate-300'
                      }`}
                    >
                      {claim.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-500">{claim.date}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <section className="rounded-xl border border-sky-400/10 bg-[#071a33]/70 p-4 backdrop-blur-xl">
          <h3 className="mb-3 font-headline text-base font-semibold uppercase tracking-[0.07em] text-white">Portfolio Mix</h3>
          <div className="h-72">
            <Doughnut
              data={{
                labels: ['Marine Hull', 'Cargo', 'Liability', 'War Risk', 'Loss of Hire'],
                datasets: [
                  {
                    data: [42, 35, 23, 15, 8],
                    backgroundColor: ['#7bd1fa', '#81ecff', '#98cbff', '#ff716c', '#7c8aa5'],
                    borderWidth: 0,
                  },
                ],
              }}
              options={{
                maintainAspectRatio: false,
                cutout: '68%',
                plugins: {
                  legend: {
                    position: 'right',
                    labels: { color: '#9eabc7', font: { size: 11 } },
                  },
                },
              }}
            />
          </div>
        </section>

        <section className="rounded-xl border border-sky-400/10 bg-[#071a33]/70 p-4 backdrop-blur-xl">
          <h3 className="mb-3 flex items-center gap-2 font-headline text-base font-semibold uppercase tracking-[0.07em] text-white">
            <Radar className="h-4 w-4 text-sky-300" /> Premium Forecast Trend
          </h3>
          <div className="h-72">
            <Line
              data={{
                labels: ['May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
                datasets: [
                  {
                    label: 'Forecast',
                    data: [4.2, 4.4, 4.3, 4.6, 4.8, 5.1, 5.3, 5.5],
                    borderColor: '#7bd1fa',
                    backgroundColor: 'rgba(123, 209, 250, 0.14)',
                    fill: true,
                    tension: 0.35,
                    pointRadius: 3,
                  },
                ],
              }}
              options={{
                maintainAspectRatio: false,
                plugins: { legend: { display: false } },
                scales: {
                  x: { ticks: { color: '#9eabc7' }, grid: { color: 'rgba(105, 118, 143, 0.2)' } },
                  y: {
                    ticks: { color: '#9eabc7', callback: (v) => `$${v}M` },
                    grid: { color: 'rgba(105, 118, 143, 0.2)' },
                  },
                },
              }}
            />
          </div>
        </section>
      </div>

      <section className="rounded-xl border border-sky-400/10 bg-[#071a33]/70 p-4 backdrop-blur-xl">
        <h3 className="mb-3 flex items-center gap-2 font-headline text-base font-semibold uppercase tracking-[0.07em] text-white">
          <AlertTriangle className="h-4 w-4 text-sky-300" /> Workflow Status
        </h3>
        <div className="grid grid-cols-1 gap-3 text-sm md:grid-cols-3">
          <article className="rounded-lg border border-slate-700/50 bg-[#03132a]/80 p-3">
            <p className="text-[10px] uppercase tracking-[0.13em] text-slate-400">Requests Pipeline</p>
            <p className="mt-2 text-slate-200">12 pending assessments</p>
          </article>
          <article className="rounded-lg border border-slate-700/50 bg-[#03132a]/80 p-3">
            <p className="text-[10px] uppercase tracking-[0.13em] text-slate-400">Claims Verification</p>
            <p className="mt-2 text-slate-200">5 claims flagged for manual checks</p>
          </article>
          <article className="rounded-lg border border-slate-700/50 bg-[#03132a]/80 p-3">
            <p className="text-[10px] uppercase tracking-[0.13em] text-slate-400">Forecast Engine</p>
            <p className="mt-2 text-slate-200">Last retrain completed successfully</p>
          </article>
        </div>
      </section>
    </div>
  );
};
