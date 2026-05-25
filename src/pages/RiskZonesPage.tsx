import { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, Database, ExternalLink, Filter, MapPin, Radar, RefreshCw, ShieldAlert, ChevronDown, ChevronUp } from 'lucide-react';
import { Map, MapControls, MapMarker, MarkerContent, MarkerTooltip } from '../components/ui/map';
import { riskZonesService, type GdeltRiskZone, type RiskZoneType } from '../services/riskZonesService';

const cardClass =
  'rounded-[28px] border border-sky-400/10 bg-slate-950/70 p-5 shadow-[0_24px_70px_rgba(0,0,0,0.35)] backdrop-blur-2xl';

const zoneColor = (score: number) => {
  if (score >= 0.68) return '#f87171';
  if (score >= 0.5) return '#f59e0b';
  return '#8cf18a';
};

const severity = (score: number) => {
  if (score >= 0.68) return 'High';
  if (score >= 0.5) return 'Elevated';
  return 'Controlled';
};

const formatPercent = (value?: number) => (typeof value === 'number' ? `${Math.round(value * 100)}%` : '-');
const formatScore = (value?: number) => (typeof value === 'number' ? value.toFixed(2) : '-');

export const RiskZonesPage = () => {
  const [selectedType, setSelectedType] = useState<RiskZoneType | 'all'>('all');
  const [zones, setZones] = useState<GdeltRiskZone[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [expandedZoneId, setExpandedZoneId] = useState<string | null>(null);

  const loadZones = async () => {
    setLoading(true);
    setError(null);
    try {
      const liveZones = await riskZonesService.getGdeltZones(12);
      setZones(liveZones);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : 'Unable to load GDELT risk zones');
      setZones([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      loadZones();
    }, 0);
    return () => window.clearTimeout(timeoutId);
  }, []);

  const filteredZones = useMemo(
    () => zones.filter((zone) => selectedType === 'all' || zone.type === selectedType),
    [selectedType, zones],
  );
  const topZone = zones[0];
  const elevatedCount = zones.filter((zone) => zone.score >= 0.5).length;
  const mapCenter = useMemo<[number, number]>(() => {
    if (!filteredZones.length) return [35, 32];
    const averageLon = filteredZones.reduce((total, zone) => total + zone.lon, 0) / filteredZones.length;
    const averageLat = filteredZones.reduce((total, zone) => total + zone.lat, 0) / filteredZones.length;
    return [averageLon, averageLat];
  }, [filteredZones]);

  return (
    <div className="space-y-6">
      <section className={cardClass}>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-[10px] uppercase tracking-[0.24em] text-sky-300">Global GDELT monitoring</p>
            <h2 className="mt-2 text-3xl font-semibold text-white">Risk Zones</h2>
            <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-300">
              Visualizes global geopolitical risk zones directly from the GDELT DOC API. Scores are based on live news
              volume, negative-tone proxy, and trend signals for strategic ports and shipping corridors.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={loadZones}
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-lg border border-sky-300/20 bg-sky-300/10 px-3 py-2 text-xs text-sky-100 transition hover:bg-sky-300/15 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
              Refresh GDELT
            </button>
            <div className="inline-flex items-center gap-2 rounded-lg border border-rose-300/20 bg-rose-300/10 px-3 py-2 text-xs text-rose-100">
              <ShieldAlert className="h-4 w-4" />
              Highest: {topZone?.name ?? 'No GDELT zones'}
            </div>
          </div>
        </div>

        <div className="mt-5 grid gap-3 md:grid-cols-5">
          {(['all', 'port', 'corridor', 'weather', 'geopolitical'] as const).map((type) => (
            <button
              key={type}
              type="button"
              onClick={() => setSelectedType(type)}
              className={`inline-flex items-center justify-center gap-2 rounded-lg border px-3 py-2 text-xs uppercase tracking-[0.12em] transition ${
                selectedType === type
                  ? 'border-sky-300/40 bg-sky-300/15 text-sky-100'
                  : 'border-slate-700/60 bg-[#021224]/80 text-slate-400 hover:bg-white/5 hover:text-slate-200'
              }`}
            >
              <Filter className="h-3.5 w-3.5" />
              {type}
            </button>
          ))}
        </div>

        <div className="mt-5 grid gap-3 md:grid-cols-4">
          <div className="rounded-lg border border-slate-700/50 bg-[#021224]/80 p-4">
            <Database className="h-5 w-5 text-sky-300" />
            <p className="mt-3 text-[10px] uppercase tracking-[0.16em] text-slate-400">GDELT zones</p>
            <p className="mt-2 text-2xl font-semibold text-white">{zones.length}</p>
          </div>
          <div className="rounded-lg border border-slate-700/50 bg-[#021224]/80 p-4">
            <Radar className="h-5 w-5 text-cyan-200" />
            <p className="mt-3 text-[10px] uppercase tracking-[0.16em] text-slate-400">Elevated zones</p>
            <p className="mt-2 text-2xl font-semibold text-white">{elevatedCount}</p>
          </div>
          <div className="rounded-lg border border-slate-700/50 bg-[#021224]/80 p-4">
            <AlertTriangle className="h-5 w-5 text-rose-300" />
            <p className="mt-3 text-[10px] uppercase tracking-[0.16em] text-slate-400">High zones</p>
            <p className="mt-2 text-2xl font-semibold text-white">
              {zones.filter((zone) => zone.score >= 0.68).length}
            </p>
          </div>
          <div className="rounded-lg border border-slate-700/50 bg-[#021224]/80 p-4">
            <MapPin className="h-5 w-5 text-lime-300" />
            <p className="mt-3 text-[10px] uppercase tracking-[0.16em] text-slate-400">Visible filter</p>
            <p className="mt-2 text-2xl font-semibold text-white">{filteredZones.length}</p>
          </div>
        </div>
      </section>

      <section className={cardClass}>
        <div className="relative h-[560px] overflow-hidden rounded-[24px] border border-sky-400/10 bg-[#020b18]">
          <Map center={mapCenter} zoom={filteredZones.length ? 2.1 : 1.65}>
            <MapControls showCompass showFullscreen position="bottom-right" />
            {filteredZones.map((zone) => {
              const color = zoneColor(zone.score);
              const size = 34 + zone.score * 52;
              return (
                <MapMarker key={zone.id} longitude={zone.lon} latitude={zone.lat}>
                  <MarkerContent>
                    <div
                      className="grid place-items-center rounded-full border backdrop-blur-sm"
                      style={{
                        width: size,
                        height: size,
                        borderColor: `${color}66`,
                        backgroundColor: `${color}24`,
                        boxShadow: `0 0 32px ${color}33`,
                      }}
                    >
                      <MapPin className="h-5 w-5" style={{ color }} />
                    </div>
                  </MarkerContent>
                  <MarkerTooltip>
                    <div className="min-w-48">
                      <p className="font-semibold text-background">{zone.name}</p>
                      <p className="mt-1 uppercase tracking-[0.12em]" style={{ color }}>
                        {severity(zone.score)} · {formatPercent(zone.score)}
                      </p>
                      <p className="mt-2 text-[11px] text-background/75">{zone.source}</p>
                    </div>
                  </MarkerTooltip>
                </MapMarker>
              );
            })}
          </Map>

          <div className="absolute left-4 top-4 rounded-lg border border-sky-300/20 bg-slate-950/75 px-3 py-2 text-xs text-slate-300 backdrop-blur">
            {loading ? 'Loading global GDELT data...' : 'Live GDELT global risk map'}
          </div>

          {!loading && !filteredZones.length && (
            <div className="absolute inset-x-4 top-1/2 mx-auto max-w-xl -translate-y-1/2 rounded-xl border border-slate-700/70 bg-slate-950/85 p-5 text-center backdrop-blur">
              <Database className="mx-auto h-6 w-6 text-sky-300" />
              <h3 className="mt-3 text-base font-semibold text-white">No GDELT zones returned</h3>
              <p className="mt-2 text-sm leading-6 text-slate-300">
                The AI risk service did not return global GDELT zones. Check that the AI service is running and can reach
                the GDELT DOC API.
              </p>
            </div>
          )}

          {error && (
            <div className="absolute bottom-4 left-4 right-4 rounded-lg border border-rose-300/25 bg-rose-400/10 px-3 py-2 text-sm text-rose-100 backdrop-blur">
              {error}
            </div>
          )}
        </div>
      </section>

      <section className={cardClass}>
        <div className="mb-4 flex items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-semibold uppercase tracking-[0.08em] text-white">Live Zone Register</h3>
            <p className="mt-1 text-xs uppercase tracking-[0.16em] text-slate-400">
              GDELT news signal, source zones, and underwriting actions
            </p>
          </div>
          <Radar className="h-5 w-5 text-sky-300" />
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-[1080px] w-full text-left text-sm">
            <thead className="bg-[#03132a]/85 text-[10px] uppercase tracking-[0.14em] text-slate-400">
              <tr>
                <th className="px-4 py-4">Zone</th>
                <th className="px-4 py-4">Type</th>
                <th className="px-4 py-4">GDELT risk</th>
                <th className="px-4 py-4">Tone</th>
                <th className="px-4 py-4">Volume</th>
                <th className="px-4 py-4">Trend</th>
                <th className="px-4 py-4">Driver</th>
                <th className="px-4 py-4">Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredZones.map((zone) => (
                <>
                  <tr key={zone.id} className="border-t border-slate-800/70 text-slate-300 hover:bg-[#061a31]/50 transition cursor-pointer">
                    <td className="px-4 py-4 text-slate-100">
                      <button
                        type="button"
                        onClick={() => setExpandedZoneId(expandedZoneId === zone.id ? null : zone.id)}
                        className="flex items-center gap-2 hover:text-sky-300 transition"
                      >
                        {expandedZoneId === zone.id ? (
                          <ChevronUp className="h-4 w-4 text-sky-300" />
                        ) : (
                          <ChevronDown className="h-4 w-4 text-slate-500" />
                        )}
                        <p>{zone.name}</p>
                      </button>
                      <p className="mt-1 text-[11px] text-slate-500">
                        {zone.origin} {'->'} {zone.destination}
                      </p>
                    </td>
                    <td className="px-4 py-4 capitalize text-slate-400">{zone.type}</td>
                    <td className="px-4 py-4">
                      <span
                        className="inline-flex items-center gap-2 rounded-full border px-2.5 py-1 text-[10px] uppercase tracking-[0.12em]"
                        style={{
                          borderColor: `${zoneColor(zone.score)}55`,
                          backgroundColor: `${zoneColor(zone.score)}18`,
                          color: zoneColor(zone.score),
                        }}
                      >
                        <AlertTriangle className="h-3 w-3" />
                        {severity(zone.score)} {formatPercent(zone.score)}
                      </span>
                    </td>
                    <td className="px-4 py-4 text-slate-300">{formatScore(zone.gdeltNegativeTone)}</td>
                    <td className="px-4 py-4 text-slate-300">{formatScore(zone.gdeltVolumeIndex)}</td>
                    <td className="px-4 py-4 text-slate-300">{formatScore(zone.gdeltTrendIndex)}</td>
                    <td className="px-4 py-4 text-slate-300">{zone.driver}</td>
                    <td className="px-4 py-4 text-slate-300">{zone.recommendation}</td>
                  </tr>
                  {expandedZoneId === zone.id && (
                    <tr className="border-t border-slate-700/40 bg-slate-950/40">
                      <td colSpan={8} className="px-4 py-4">
                        <div className="space-y-4">
                          {zone.articleImage && (
                            <div className="flex gap-4">
                              <div className="h-48 w-64 flex-shrink-0 overflow-hidden rounded-lg border border-slate-700/50 bg-slate-900/50">
                                <img
                                  src={zone.articleImage}
                                  alt={zone.headline || zone.name}
                                  loading="lazy"
                                  className="h-full w-full object-cover"
                                />
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="text-[10px] uppercase tracking-[0.14em] text-sky-300 font-semibold">Related Article</p>
                                <h4 className="mt-2 text-sm font-semibold text-slate-100 line-clamp-2">{zone.headline || zone.name}</h4>
                                <p className="mt-2 text-xs text-slate-300 line-clamp-3">{zone.articleSnippet || zone.driver}</p>
                                <div className="mt-3 flex flex-wrap items-center gap-3">
                                  <span className="text-[10px] uppercase tracking-[0.12em] text-slate-500">{zone.articleSource || zone.source}</span>
                                  {zone.articleUrl && (
                                    <a
                                      href={zone.articleUrl}
                                      target="_blank"
                                      rel="noreferrer"
                                      className="inline-flex items-center gap-1 text-[10px] uppercase tracking-[0.12em] text-sky-300 hover:text-sky-200 transition"
                                    >
                                      Read more <ExternalLink className="h-3 w-3" />
                                    </a>
                                  )}
                                </div>
                              </div>
                            </div>
                          )}
                          {!zone.articleImage && (
                            <div className="text-sm text-slate-400">
                              <p className="text-[10px] uppercase tracking-[0.14em] text-sky-300 font-semibold mb-2">Article Information</p>
                              <p className="font-medium text-slate-100">{zone.headline || zone.name}</p>
                              <p className="mt-2 text-xs leading-5">{zone.articleSnippet || zone.driver}</p>
                              <div className="mt-3 flex gap-3">
                                <span className="text-[10px] text-slate-500">{zone.articleSource || zone.source}</span>
                                {zone.articleUrl && (
                                  <a
                                    href={zone.articleUrl}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="inline-flex items-center gap-1 text-[10px] text-sky-300 hover:text-sky-200 transition"
                                  >
                                    Read more <ExternalLink className="h-3 w-3" />
                                  </a>
                                )}
                              </div>
                            </div>
                          )}
                        </div>
                      </td>
                    </tr>
                  )}
                </>
              ))}
              {!loading && !filteredZones.length && (
                <tr className="border-t border-slate-800/70 text-slate-400">
                  <td className="px-4 py-6 text-center" colSpan={8}>
                    No GDELT zones match this filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
