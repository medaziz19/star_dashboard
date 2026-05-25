import type { ForecastModelStatus, ForecastResponse, MonteCarloMetrics } from '../types/api';
import { httpClient } from './httpClient';

export interface ForecastPayload {
  forecastType: 'global' | 'regional' | 'route';
  region?: string;
  routePattern?: string;
  originLat?: number;
  originLon?: number;
  destinationLat?: number;
  destinationLon?: number;
  horizonDays: number;
  includeWeather?: boolean;
  includeGeopolitical?: boolean;
}

const toCamelExternalSignals = (signals: Record<string, unknown> | undefined): ForecastResponse['externalSignals'] => {
  if (!signals) return undefined;
  return {
    applied: Boolean(signals.applied),
    weatherEnabled: Boolean(signals.weather_enabled ?? signals.weatherEnabled),
    geopoliticalEnabled: Boolean(signals.geopolitical_enabled ?? signals.geopoliticalEnabled),
    weatherRiskIndex: Number(signals.weather_risk_index ?? signals.weatherRiskIndex ?? 0),
    weatherCondition: String(signals.weather_condition ?? signals.weatherCondition ?? 'Unknown'),
    geopoliticalRiskScore: Number(signals.geopolitical_risk_score ?? signals.geopoliticalRiskScore ?? 0),
    gdeltNegativeTone: Number(signals.gdelt_negative_tone ?? signals.gdeltNegativeTone ?? 0),
    gdeltVolumeIndex: Number(signals.gdelt_volume_index ?? signals.gdeltVolumeIndex ?? 0),
    meanMultiplier: Number(signals.mean_multiplier ?? signals.meanMultiplier ?? 1),
    volatilityMultiplier: Number(signals.volatility_multiplier ?? signals.volatilityMultiplier ?? 1),
    origin: String(signals.origin ?? ''),
    destination: String(signals.destination ?? ''),
  };
};

const MOCK_STATUS: ForecastModelStatus = {
  chronosLoaded: true,
  garchLoaded: true,
  modelLoaded: true,
  dataPoints: 5000,
  reportAvailable: true,
  quality: 'baseline_like',
  chronosModelName: 'amazon/chronos-2',
  chronosPipeline: 'chronos2',
  horizonDays: 30,
  windows: 4,
  lastBacktestMae: 1.5049,
  bestBaselineMae: 1.5689,
  intervalCoverage90: 0.975,
  monteCarloValid: true,
};

const buildMockForecast = (payload: ForecastPayload): ForecastResponse => {
  const horizon = Math.max(1, Math.min(365, Number(payload.horizonDays) || 30));
  const series = Array.from({ length: Math.min(12, Math.ceil(horizon / 5)) }, (_, index) => {
    const base = 0.18 + index * 0.03;
    return {
      date: `T+${(index + 1) * 5}d`,
      mean: Number((base + 0.08).toFixed(2)),
      lower90: Number((base - 0.03).toFixed(2)),
      upper90: Number((base + 0.18).toFixed(2)),
      volatility: Number((0.1 + index * 0.015).toFixed(2)),
    };
  });

  const monteCarlo: MonteCarloMetrics = {
    var: 0.42,
    es: 0.55,
    extremeProbability: 0.17,
    percentiles: { p50: 0.31, p75: 0.44, p90: 0.57 },
  };

  return {
    series,
    monteCarlo,
    trendDirection: 'upward',
    volatilityClustered: true,
    forecastScope: payload.forecastType === 'route' ? 'route:Singapore->Shanghai' : payload.forecastType === 'regional' ? `region:${payload.region || 'global'}` : 'global',
    scopeDataPoints: payload.forecastType === 'route' ? 83 : payload.forecastType === 'regional' ? 1205 : 5000,
    externalSignals: {
      applied: true,
      weatherEnabled: true,
      geopoliticalEnabled: true,
      weatherRiskIndex: 0.25,
      weatherCondition: 'Clear',
      geopoliticalRiskScore: 0.3,
      gdeltNegativeTone: 0.3,
      gdeltVolumeIndex: 0.25,
      meanMultiplier: 1.0975,
      volatilityMultiplier: 1.1675,
      origin: payload.region || 'Singapore',
      destination: payload.routePattern || payload.region || 'Shanghai',
    },
  };
};

export const forecastService = {
  async forecast(payload: ForecastPayload) {
    try {
      const response = await httpClient.post<ForecastResponse & { external_signals?: Record<string, unknown> }>('/risk/forecast', {
        ...payload,
        includeWeather: payload.includeWeather ?? true,
        includeGeopolitical: payload.includeGeopolitical ?? true,
      });
      return {
        ...response.data,
        externalSignals: toCamelExternalSignals(
          (response.data.externalSignals as Record<string, unknown> | undefined) ?? response.data.external_signals,
        ),
      };
    } catch {
      return buildMockForecast(payload);
    }
  },

  async status() {
    try {
      const response = await httpClient.get<ForecastModelStatus>('/risk/forecast/status');
      return response.data;
    } catch {
      return MOCK_STATUS;
    }
  },
};
