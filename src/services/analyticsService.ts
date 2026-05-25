import type { AnalyticsResponse } from '../types/api';
import { httpClient } from './httpClient';

const MOCK_ANALYTICS: AnalyticsResponse = {
  totalActivePolicies: 1221,
  totalInsuredValue: 78345000,
  totalPremiumCollected: 4982000,
  averageRiskByTransport: {
    Maritime: 0.38,
    Air: 0.22,
    Road: 0.41,
    Rail: 0.29,
  },
  incidentTrend: [
    { label: 'Jan', value: 0.27 },
    { label: 'Feb', value: 0.26 },
    { label: 'Mar', value: 0.31 },
    { label: 'Apr', value: 0.34 },
    { label: 'May', value: 0.32 },
    { label: 'Jun', value: 0.29 },
  ],
  modelAccuracyTrend: [
    { label: 'Jan', value: 0.72 },
    { label: 'Feb', value: 0.75 },
    { label: 'Mar', value: 0.78 },
    { label: 'Apr', value: 0.79 },
    { label: 'May', value: 0.81 },
    { label: 'Jun', value: 0.83 },
  ],
  averageCargoValue: 64165,
  averageRiskScore: 0.37,
  highRiskCount: 84,
  statusBreakdown: [
    { label: 'active', value: 911 },
    { label: 'pending', value: 184 },
    { label: 'assessed', value: 92 },
    { label: 'cancelled', value: 34 },
  ],
};

const toNumber = (value: unknown, fallback = 0) => {
  const numberValue = Number(value);
  return Number.isFinite(numberValue) ? numberValue : fallback;
};

const normalizeAnalytics = (data: Record<string, unknown>): AnalyticsResponse => {
  if ('totalActivePolicies' in data || 'averageRiskByTransport' in data) {
    return {
      ...MOCK_ANALYTICS,
      ...data,
    };
  }

  const rawStatus = Array.isArray(data.statusBreakdown) ? data.statusBreakdown : [];
  const statusBreakdown = rawStatus.map((item: Record<string, unknown>) => ({
    label: String(item._id ?? item.label ?? 'unknown'),
    value: toNumber(item.count ?? item.value),
  }));
  const statusMap = new Map(statusBreakdown.map((item) => [item.label.toLowerCase(), item.value]));
  const activePolicies = (statusMap.get('approved') ?? 0) + (statusMap.get('active') ?? 0);
  const totalRequests = statusBreakdown.reduce((sum, item) => sum + item.value, 0);
  const exposure = (data.exposure as Record<string, unknown> | undefined) ?? {};
  const risk = (data.risk as Record<string, unknown> | undefined) ?? {};
  const totalExposure = toNumber(exposure.totalExposure);
  const averageRiskScore = toNumber(risk.averageRiskScore);
  const highRiskCount = toNumber(risk.highRiskCount);
  const collectedPremium = totalExposure * Math.max(0.01, Math.min(0.08, 0.018 + averageRiskScore * 0.025));

  return {
    totalActivePolicies: activePolicies,
    totalInsuredValue: totalExposure,
    totalPremiumCollected: Number(collectedPremium.toFixed(2)),
    averageRiskByTransport: {
      Portfolio: averageRiskScore,
      'High risk share': totalRequests > 0 ? highRiskCount / totalRequests : 0,
      'Approval ratio': totalRequests > 0 ? activePolicies / totalRequests : 0,
    },
    incidentTrend: statusBreakdown.length
      ? statusBreakdown.map((item) => ({ label: item.label, value: item.value }))
      : MOCK_ANALYTICS.incidentTrend,
    modelAccuracyTrend: [
      { label: 'Average risk', value: averageRiskScore },
      { label: 'Portfolio quality', value: Math.max(0, 1 - averageRiskScore) },
      { label: 'High risk share', value: totalRequests > 0 ? highRiskCount / totalRequests : 0 },
    ],
    averageCargoValue: toNumber(exposure.averageCargoValue),
    averageRiskScore,
    highRiskCount,
    statusBreakdown,
  };
};

export const analyticsService = {
  async getAnalytics() {
    try {
      const response = await httpClient.get<Record<string, unknown>>('/admin/analytics');
      return normalizeAnalytics(response.data);
    } catch {
      return MOCK_ANALYTICS;
    }
  },
};
