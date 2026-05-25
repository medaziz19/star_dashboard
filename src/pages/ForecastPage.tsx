import { type FormEvent, useEffect, useMemo, useState } from 'react';
import {
  CategoryScale,
  Chart as ChartJS,
  Filler,
  Legend,
  LinearScale,
  LineElement,
  PointElement,
  Tooltip,
} from 'chart.js';
import { Line } from 'react-chartjs-2';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Cpu,
  Gauge,
  Newspaper,
  ListChecks,
  CloudSun,
  Radar,
  Scale,
  ShieldAlert,
  ShieldCheck,
  TrendingUp,
  Waves,
} from 'lucide-react';
import { forecastService, type ForecastPayload } from '../services/forecastService';
import { CoordinatePickerMap, type MapPoint } from '../components/maps/CoordinatePickerMap';
import type { ForecastModelStatus, ForecastResponse } from '../types/api';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Tooltip, Legend, Filler);

const cardClass = 'rounded-[28px] border border-sky-400/10 bg-slate-950/70 p-5 shadow-[0_24px_70px_rgba(0,0,0,0.35)] backdrop-blur-2xl';

const formatMetric = (value?: number, digits = 3) => (typeof value === 'number' ? value.toFixed(digits) : '-');
const formatPercent = (value?: number) => (typeof value === 'number' ? `${Math.round(value * 100)}%` : '-');
const formatQuality = (value?: string) => (value ? value.replaceAll('_', ' ') : 'not evaluated');
const formatScope = (value?: string) => (value ? value.replaceAll('_', ' ').replace(':', ': ') : 'not run');
const percentileLabel = (key: string) => (key.startsWith('p') ? key.toUpperCase() : `P${key}`);

const getPercentileValue = (percentiles: Record<string, number> | undefined, target: string) => {
  if (!percentiles) return undefined;
  return percentiles[target] ?? percentiles[`p${target}`] ?? percentiles[`P${target}`];
};

const getDecisionProfile = (forecast: ForecastResponse | null, status: ForecastModelStatus | null) => {
  if (!forecast) {
    return {
      level: 'Awaiting forecast',
      tone: 'text-slate-200',
      badge: 'border-slate-500/30 bg-slate-500/10 text-slate-200',
      action: 'Run a route or regional forecast to generate underwriting guidance.',
      pricing: 'No loading recommendation yet.',
      capacity: 'Capacity position unavailable.',
      reasons: ['Forecast has not been run for the selected exposure.'],
    };
  }

  const extreme = forecast.monteCarlo.extremeProbability;
  const var95 = forecast.monteCarlo.var;
  const es95 = forecast.monteCarlo.es;
  const p50 = getPercentileValue(forecast.monteCarlo.percentiles, '50') ?? 0;
  const p95 = getPercentileValue(forecast.monteCarlo.percentiles, '95') ?? var95;
  const tailRatio = p50 > 0 ? es95 / p50 : es95 > 0 ? 2 : 1;
  const modelReliable = Boolean(status?.monteCarloValid && status?.intervalCoverage90 && status.intervalCoverage90 >= 0.7);
  const severe = extreme >= 0.25 || tailRatio >= 1.8 || forecast.volatilityClustered;
  const elevated = extreme >= 0.12 || forecast.trendDirection === 'upward' || tailRatio >= 1.35;

  if (severe) {
    return {
      level: 'Refer before binding',
      tone: 'text-rose-100',
      badge: 'border-rose-300/25 bg-rose-400/10 text-rose-100',
      action: 'Escalate to senior underwriting and require route mitigation evidence before approval.',
      pricing: 'Apply a high risk loading and review deductibles against the ES 95 tail estimate.',
      capacity: 'Limit line size or split capacity until volatility normalizes.',
      reasons: [
        `Extreme scenario probability is ${formatPercent(extreme)}.`,
        `ES 95 is ${formatMetric(es95, 2)} versus VaR 95 at ${formatMetric(var95, 2)}.`,
        forecast.volatilityClustered ? 'Volatility clustering is detected.' : 'Tail exposure is materially above the median scenario.',
        modelReliable ? 'Backtest coverage is acceptable for decision support.' : 'Model quality needs analyst review.',
      ],
    };
  }

  if (elevated) {
    return {
      level: 'Price with controls',
      tone: 'text-amber-100',
      badge: 'border-amber-300/25 bg-amber-300/10 text-amber-100',
      action: 'Proceed only with documented controls for route, carrier, and cargo handling.',
      pricing: 'Use moderate loading and compare premium adequacy against VaR 95.',
      capacity: 'Keep standard capacity but monitor accumulations on the same corridor.',
      reasons: [
        `Trend is ${forecast.trendDirection}.`,
        `Extreme scenario probability is ${formatPercent(extreme)}.`,
        `P95 scenario total is ${formatMetric(p95, 2)}.`,
        modelReliable ? 'Monte Carlo validation is green.' : 'Treat outputs as directional until backtest improves.',
      ],
    };
  }

  return {
    level: 'Standard appetite',
    tone: 'text-lime-100',
    badge: 'border-lime-300/25 bg-lime-300/10 text-lime-100',
    action: 'Exposure is inside normal appetite for the selected horizon.',
    pricing: 'Standard technical price is likely adequate; validate against cargo value and contract terms.',
    capacity: 'Standard capacity can be considered if request-level risk checks are clean.',
    reasons: [
      `Trend is ${forecast.trendDirection}.`,
      `Extreme scenario probability is ${formatPercent(extreme)}.`,
      `VaR 95 is ${formatMetric(var95, 2)}.`,
      modelReliable ? 'Model validation signals are usable.' : 'Model status should be reviewed before final authority.',
    ],
  };
};

export const ForecastPage = () => {
  const [payload, setPayload] = useState<ForecastPayload>({
    forecastType: 'global',
    horizonDays: 30,
    region: '',
    routePattern: '',
    includeWeather: true,
    includeGeopolitical: true,
  });
  const [forecast, setForecast] = useState<ForecastResponse | null>(null);
  const [modelStatus, setModelStatus] = useState<ForecastModelStatus | null>(null);
  const [loading, setLoading] = useState(false);
  const [mapMode, setMapMode] = useState<'origin' | 'destination'>('origin');
  const [originPoint, setOriginPoint] = useState<MapPoint | undefined>();
  const [destinationPoint, setDestinationPoint] = useState<MapPoint | undefined>();

  const decisionProfile = useMemo(() => getDecisionProfile(forecast, modelStatus), [forecast, modelStatus]);
  const percentileRows = useMemo(() => {
    const percentiles = forecast?.monteCarlo.percentiles ?? {};
    return Object.entries(percentiles)
      .map(([label, value]) => ({ label: percentileLabel(label), value }))
      .sort((left, right) => Number(left.label.replace('P', '')) - Number(right.label.replace('P', '')));
  }, [forecast]);

  useEffect(() => {
    let alive = true;
    forecastService.status().then((status) => {
      if (alive) {
        setModelStatus(status);
      }
    });
    return () => {
      alive = false;
    };
  }, []);

  const chartData = useMemo(
    () => ({
      labels: forecast?.series.map((point) => point.date) ?? [],
      datasets: [
        {
          label: 'Mean risk',
          data: forecast?.series.map((point) => point.mean) ?? [],
          borderColor: '#7bd1fa',
          backgroundColor: 'rgba(123, 209, 250, 0.14)',
          fill: true,
          tension: 0.35,
        },
        {
          label: 'Upper 90',
          data: forecast?.series.map((point) => point.upper90) ?? [],
          borderColor: '#f59e0b',
          borderDash: [6, 6],
          tension: 0.35,
        },
        {
          label: 'Lower 90',
          data: forecast?.series.map((point) => point.lower90) ?? [],
          borderColor: '#8cf18a',
          borderDash: [6, 6],
          tension: 0.35,
        },
      ],
    }),
    [forecast],
  );

  const runForecast = async (event?: FormEvent<HTMLFormElement>) => {
    event?.preventDefault();
    setLoading(true);
    try {
      const [data, status] = await Promise.all([forecastService.forecast(payload), forecastService.status()]);
      setForecast(data);
      setModelStatus(status);
    } finally {
      setLoading(false);
    }
  };

  const applyOriginPoint = (point: MapPoint) => {
    setOriginPoint(point);
    setPayload((current) => ({
      ...current,
      forecastType: 'route',
      region: current.region || point.label,
      routePattern: `${point.label} -> ${destinationPoint?.label ?? 'Selected destination'}`,
      originLat: point.lat,
      originLon: point.lon,
    }));
  };

  const applyDestinationPoint = (point: MapPoint) => {
    setDestinationPoint(point);
    setPayload((current) => ({
      ...current,
      forecastType: 'route',
      routePattern: `${originPoint?.label ?? 'Selected origin'} -> ${point.label}`,
      destinationLat: point.lat,
      destinationLon: point.lon,
    }));
  };

  return (
    <div className="space-y-6">
      <section className={cardClass}>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-[10px] uppercase tracking-[0.24em] text-sky-300">Risk projection</p>
            <h2 className="mt-2 text-3xl font-semibold text-white">Forecast</h2>
          </div>
          <div className="inline-flex items-center gap-2 rounded-full border border-sky-300/20 bg-sky-300/10 px-3 py-1 text-[10px] uppercase tracking-[0.18em] text-sky-200">
            <Radar className="h-3.5 w-3.5" />
            {modelStatus?.chronosPipeline === 'chronos2' ? 'Chronos-2 active' : 'Forecast engine'}
          </div>
        </div>

        <form onSubmit={runForecast} className="mt-6 grid gap-3 lg:grid-cols-5">
          <select
            value={payload.forecastType}
            onChange={(event) =>
              setPayload((current) => ({
                ...current,
                forecastType: event.target.value as ForecastPayload['forecastType'],
                region: event.target.value === 'global' ? '' : current.region,
                routePattern: event.target.value === 'route' ? current.routePattern : '',
              }))
            }
            className="rounded-2xl border border-slate-700/60 bg-[#021224] px-3 py-3 text-sm text-slate-100 outline-none transition focus:border-sky-300/40"
          >
            <option value="global">Global</option>
            <option value="regional">Regional</option>
            <option value="route">Route</option>
          </select>
          <input
            value={payload.region}
            onChange={(event) => setPayload((current) => ({ ...current, region: event.target.value }))}
            disabled={payload.forecastType === 'global'}
            placeholder={payload.forecastType === 'regional' ? 'Region or port, e.g. Shanghai' : 'Region not required'}
            className="rounded-2xl border border-slate-700/60 bg-[#021224] px-3 py-3 text-sm text-slate-100 outline-none transition placeholder:text-slate-500 focus:border-sky-300/40"
          />
          <input
            value={payload.routePattern}
            onChange={(event) => setPayload((current) => ({ ...current, routePattern: event.target.value }))}
            disabled={payload.forecastType !== 'route'}
            placeholder={payload.forecastType === 'route' ? 'Origin -> destination, e.g. Singapore -> Shanghai' : 'Route only'}
            className="rounded-2xl border border-slate-700/60 bg-[#021224] px-3 py-3 text-sm text-slate-100 outline-none transition placeholder:text-slate-500 focus:border-sky-300/40"
          />
          <input
            type="number"
            min={1}
            max={365}
            value={payload.horizonDays}
            onChange={(event) => setPayload((current) => ({ ...current, horizonDays: Number(event.target.value) }))}
            className="rounded-2xl border border-slate-700/60 bg-[#021224] px-3 py-3 text-sm text-slate-100 outline-none transition focus:border-sky-300/40"
          />
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-2xl bg-[#7bd1fa] px-4 py-3 text-sm font-semibold text-[#003a53] transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? 'Running...' : 'Run Forecast'}
            {!loading && <ArrowRight className="h-4 w-4" />}
          </button>
          <label className="inline-flex items-center gap-2 rounded-2xl border border-slate-700/60 bg-[#021224] px-3 py-3 text-sm text-slate-100 lg:col-span-1">
            <input
              type="checkbox"
              checked={payload.includeWeather}
              onChange={() => setPayload((current) => ({ ...current, includeWeather: !current.includeWeather }))}
              className="h-4 w-4 accent-[#7bd1fa]"
            />
            Weather
          </label>
          <label className="inline-flex items-center gap-2 rounded-2xl border border-slate-700/60 bg-[#021224] px-3 py-3 text-sm text-slate-100 lg:col-span-1">
            <input
              type="checkbox"
              checked={payload.includeGeopolitical}
              onChange={() => setPayload((current) => ({ ...current, includeGeopolitical: !current.includeGeopolitical }))}
              className="h-4 w-4 accent-[#7bd1fa]"
            />
            GDELT
          </label>
        </form>
      </section>

      <CoordinatePickerMap
        origin={originPoint}
        destination={destinationPoint}
        mode={mapMode}
        onModeChange={setMapMode}
        onSelectOrigin={applyOriginPoint}
        onSelectDestination={applyDestinationPoint}
      />

      <section className={cardClass}>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-[10px] uppercase tracking-[0.22em] text-sky-300">Underwriting decision support</p>
            <h3 className={`mt-2 text-2xl font-semibold ${decisionProfile.tone}`}>{decisionProfile.level}</h3>
            <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-300">{decisionProfile.action}</p>
          </div>
          <span className={`inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-xs ${decisionProfile.badge}`}>
            {forecast ? <ShieldAlert className="h-4 w-4" /> : <Radar className="h-4 w-4" />}
            Decision guide
          </span>
        </div>

        <div className="mt-5 grid gap-4 lg:grid-cols-3">
          <div className="rounded-lg border border-slate-700/50 bg-[#021224]/80 p-4">
            <Scale className="h-5 w-5 text-sky-300" />
            <p className="mt-3 text-[10px] uppercase tracking-[0.16em] text-slate-400">Pricing stance</p>
            <p className="mt-2 text-sm leading-6 text-slate-200">{decisionProfile.pricing}</p>
          </div>
          <div className="rounded-lg border border-slate-700/50 bg-[#021224]/80 p-4">
            <Gauge className="h-5 w-5 text-cyan-200" />
            <p className="mt-3 text-[10px] uppercase tracking-[0.16em] text-slate-400">Capacity stance</p>
            <p className="mt-2 text-sm leading-6 text-slate-200">{decisionProfile.capacity}</p>
          </div>
          <div className="rounded-lg border border-slate-700/50 bg-[#021224]/80 p-4">
            <ListChecks className="h-5 w-5 text-lime-300" />
            <p className="mt-3 text-[10px] uppercase tracking-[0.16em] text-slate-400">Why this action</p>
            <div className="mt-2 space-y-2">
              {decisionProfile.reasons.map((reason) => (
                <div key={reason} className="flex gap-2 text-sm leading-5 text-slate-300">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-lime-300" />
                  <span>{reason}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className={cardClass}>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-[10px] uppercase tracking-[0.22em] text-sky-300">External risk signals</p>
            <h3 className="mt-2 text-xl font-semibold text-white">
              {forecast?.externalSignals?.applied ? 'Weather and GDELT adjusted' : 'External signals waiting'}
            </h3>
            <p className="mt-1 text-xs text-slate-400">
              Live conditions adjust Chronos mean and GARCH volatility before Monte Carlo VaR and ES are calculated.
            </p>
          </div>
          <span className="inline-flex items-center gap-2 rounded-lg border border-sky-300/20 bg-sky-300/10 px-3 py-2 text-xs text-sky-100">
            <CloudSun className="h-4 w-4" />
            {forecast?.externalSignals?.origin && forecast.externalSignals.destination
              ? `${forecast.externalSignals.origin} -> ${forecast.externalSignals.destination}`
              : 'No scope'}
          </span>
        </div>

        <div className="mt-5 grid gap-3 md:grid-cols-4">
          <div className="rounded-lg border border-slate-700/50 bg-[#021224]/80 p-4">
            <CloudSun className="h-5 w-5 text-sky-300" />
            <p className="mt-3 text-[10px] uppercase tracking-[0.16em] text-slate-400">Weather risk</p>
            <p className="mt-2 text-xl font-semibold text-white">{formatMetric(forecast?.externalSignals?.weatherRiskIndex, 2)}</p>
            <p className="mt-1 text-xs text-slate-500">{forecast?.externalSignals?.weatherCondition ?? '-'}</p>
          </div>
          <div className="rounded-lg border border-slate-700/50 bg-[#021224]/80 p-4">
            <Newspaper className="h-5 w-5 text-cyan-200" />
            <p className="mt-3 text-[10px] uppercase tracking-[0.16em] text-slate-400">GDELT risk</p>
            <p className="mt-2 text-xl font-semibold text-white">{formatMetric(forecast?.externalSignals?.geopoliticalRiskScore, 2)}</p>
            <p className="mt-1 text-xs text-slate-500">News volume {formatMetric(forecast?.externalSignals?.gdeltVolumeIndex, 2)}</p>
          </div>
          <div className="rounded-lg border border-slate-700/50 bg-[#021224]/80 p-4">
            <TrendingUp className="h-5 w-5 text-lime-300" />
            <p className="mt-3 text-[10px] uppercase tracking-[0.16em] text-slate-400">Mean multiplier</p>
            <p className="mt-2 text-xl font-semibold text-white">{formatMetric(forecast?.externalSignals?.meanMultiplier, 3)}</p>
            <p className="mt-1 text-xs text-slate-500">Applied to incident expectation</p>
          </div>
          <div className="rounded-lg border border-slate-700/50 bg-[#021224]/80 p-4">
            <Waves className="h-5 w-5 text-amber-300" />
            <p className="mt-3 text-[10px] uppercase tracking-[0.16em] text-slate-400">Volatility multiplier</p>
            <p className="mt-2 text-xl font-semibold text-white">{formatMetric(forecast?.externalSignals?.volatilityMultiplier, 3)}</p>
            <p className="mt-1 text-xs text-slate-500">Applied before tail simulation</p>
          </div>
        </div>
      </section>

      <section className={cardClass}>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-[10px] uppercase tracking-[0.22em] text-sky-300">Forecast model quality</p>
            <h3 className="mt-2 text-xl font-semibold capitalize text-white">{formatQuality(modelStatus?.quality)}</h3>
            <p className="mt-1 text-xs text-slate-400">{modelStatus?.chronosModelName ?? 'Model status unavailable'}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <span className="inline-flex items-center gap-2 rounded-lg border border-sky-300/20 bg-sky-300/10 px-3 py-2 text-xs text-sky-100">
              {modelStatus?.chronosLoaded ? <CheckCircle2 className="h-4 w-4" /> : <AlertTriangle className="h-4 w-4" />}
              Chronos
            </span>
            <span className="inline-flex items-center gap-2 rounded-lg border border-lime-300/20 bg-lime-300/10 px-3 py-2 text-xs text-lime-100">
              {modelStatus?.garchLoaded ? <CheckCircle2 className="h-4 w-4" /> : <AlertTriangle className="h-4 w-4" />}
              GARCH
            </span>
            <span className="inline-flex items-center gap-2 rounded-lg border border-cyan-300/20 bg-cyan-300/10 px-3 py-2 text-xs text-cyan-100">
              {modelStatus?.monteCarloValid ? <ShieldCheck className="h-4 w-4" /> : <AlertTriangle className="h-4 w-4" />}
              Monte Carlo
            </span>
          </div>
        </div>

        {forecast && !forecast.forecastScope && (
          <div className="mt-5 rounded-lg border border-amber-300/25 bg-amber-300/10 p-3 text-sm text-amber-100">
            The forecast service did not return scope metadata. Restart the AI Risk Service so regional and route forecasts use the latest scoped model code.
          </div>
        )}

        <div className="mt-5 grid gap-3 md:grid-cols-6">
          {[
            ['Backtest MAE', formatMetric(modelStatus?.lastBacktestMae, 4)],
            ['Baseline MAE', formatMetric(modelStatus?.bestBaselineMae, 4)],
            ['90% Coverage', formatPercent(modelStatus?.intervalCoverage90)],
            ['Windows', modelStatus?.windows ? String(modelStatus.windows) : '-'],
            ['Forecast scope', formatScope(forecast?.forecastScope)],
            ['Scope rows', forecast?.scopeDataPoints ? forecast.scopeDataPoints.toLocaleString() : '-'],
          ].map(([label, value]) => (
            <div key={label} className="rounded-lg border border-slate-700/50 bg-[#021224]/80 p-4">
              <p className="text-[10px] uppercase tracking-[0.16em] text-slate-400">{label}</p>
              <p className="mt-2 text-xl font-semibold text-white">{value}</p>
            </div>
          ))}
        </div>
      </section>

      <section className={cardClass}>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h3 className="text-base font-semibold uppercase tracking-[0.08em] text-white">Forecast Curve</h3>
            <p className="mt-1 text-xs text-slate-400">Mean forecast with 90% uncertainty band for the selected exposure horizon.</p>
          </div>
          {forecast && (
            <div className="inline-flex items-center gap-2 rounded-lg border border-slate-700/60 bg-[#021224]/80 px-3 py-2 text-xs text-slate-200">
              <TrendingUp className="h-4 w-4 text-sky-300" />
              {forecast.series.length} forecast points
            </div>
          )}
        </div>
        <div className="mt-4 h-80">
          <Line
            data={chartData}
            options={{
              maintainAspectRatio: false,
              plugins: { legend: { labels: { color: '#9eabc7' } } },
              scales: {
                x: { ticks: { color: '#9eabc7' }, grid: { color: 'rgba(105,118,143,0.12)' } },
                y: { ticks: { color: '#9eabc7' }, grid: { color: 'rgba(105,118,143,0.12)' } },
              },
            }}
          />
        </div>
      </section>

      <section className={cardClass}>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-[10px] uppercase tracking-[0.22em] text-sky-300">Tail scenario ladder</p>
            <h3 className="mt-2 text-xl font-semibold text-white">Monte Carlo distribution</h3>
            <p className="mt-1 text-xs text-slate-400">Use the upper percentiles to set referrals, deductibles, and reinsurance attention points.</p>
          </div>
          <span className="inline-flex items-center gap-2 rounded-lg border border-cyan-300/20 bg-cyan-300/10 px-3 py-2 text-xs text-cyan-100">
            <Cpu className="h-4 w-4" />
            {forecast ? `${formatMetric(forecast.monteCarlo.var, 2)} VaR 95` : 'Waiting'}
          </span>
        </div>

        <div className="mt-5 grid gap-3 md:grid-cols-5">
          {(percentileRows.length ? percentileRows : ['P5', 'P25', 'P50', 'P75', 'P95'].map((label) => ({ label, value: 0 }))).map((row) => {
            const maxValue = Math.max(...percentileRows.map((item) => item.value), forecast?.monteCarlo.var ?? 0, 1);
            const width = forecast ? Math.max(6, Math.min(100, (row.value / maxValue) * 100)) : 0;
            return (
              <div key={row.label} className="rounded-lg border border-slate-700/50 bg-[#021224]/80 p-4">
                <p className="text-[10px] uppercase tracking-[0.16em] text-slate-400">{row.label}</p>
                <p className="mt-2 text-xl font-semibold text-white">{forecast ? formatMetric(row.value, 2) : '-'}</p>
                <div className="mt-3 h-1.5 rounded-full bg-slate-800">
                  <div className="h-full rounded-full bg-[#7bd1fa]" style={{ width: `${width}%` }} />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <div className="grid gap-5 md:grid-cols-3">
        <article className={cardClass}>
          <Activity className="h-5 w-5 text-sky-300" />
          <p className="mt-3 text-[10px] uppercase tracking-[0.18em] text-slate-400">Trend</p>
          <p className="mt-2 text-2xl font-semibold capitalize text-white">{forecast?.trendDirection ?? 'Waiting'}</p>
        </article>
        <article className={cardClass}>
          <Waves className="h-5 w-5 text-cyan-200" />
          <p className="mt-3 text-[10px] uppercase tracking-[0.18em] text-slate-400">Volatility cluster</p>
          <p className="mt-2 text-2xl font-semibold text-white">{forecast ? (forecast.volatilityClustered ? 'Detected' : 'Clear') : '-'}</p>
        </article>
        <article className={cardClass}>
          <Radar className="h-5 w-5 text-lime-300" />
          <p className="mt-3 text-[10px] uppercase tracking-[0.18em] text-slate-400">Extreme probability</p>
          <p className="mt-2 text-2xl font-semibold text-white">
            {forecast ? `${Math.round(forecast.monteCarlo.extremeProbability * 100)}%` : '-'}
          </p>
        </article>
      </div>

      <div className="grid gap-5 md:grid-cols-3">
        <article className={cardClass}>
          <Cpu className="h-5 w-5 text-sky-300" />
          <p className="mt-3 text-[10px] uppercase tracking-[0.18em] text-slate-400">VaR 95</p>
          <p className="mt-2 text-2xl font-semibold text-white">{forecast ? formatMetric(forecast.monteCarlo.var, 2) : '-'}</p>
        </article>
        <article className={cardClass}>
          <ShieldCheck className="h-5 w-5 text-cyan-200" />
          <p className="mt-3 text-[10px] uppercase tracking-[0.18em] text-slate-400">ES 95</p>
          <p className="mt-2 text-2xl font-semibold text-white">{forecast ? formatMetric(forecast.monteCarlo.es, 2) : '-'}</p>
        </article>
        <article className={cardClass}>
          <CheckCircle2 className="h-5 w-5 text-lime-300" />
          <p className="mt-3 text-[10px] uppercase tracking-[0.18em] text-slate-400">Backtest report</p>
          <p className="mt-2 text-2xl font-semibold text-white">{modelStatus?.reportAvailable ? 'Available' : 'Missing'}</p>
        </article>
      </div>
    </div>
  );
};
