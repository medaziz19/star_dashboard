import { httpClient } from './httpClient';

export type RiskZoneType = 'port' | 'corridor' | 'weather' | 'geopolitical';

export interface GdeltRiskZone {
  id: string;
  name: string;
  headline?: string;
  type: RiskZoneType;
  lat: number;
  lon: number;
  origin: string;
  destination: string;
  score: number;
  gdeltNegativeTone: number;
  gdeltVolumeIndex: number;
  gdeltTrendIndex: number;
  driver: string;
  recommendation: string;
  source: string;
  updatedAt: string;
  articleUrl?: string;
  articleSnippet?: string;
  articleSource?: string;
  articlePublishedAt?: string;
  articleImage?: string;
}

interface GdeltRiskZoneResponse {
  source: string;
  generated_at?: string;
  generatedAt?: string;
  zones: Array<{
    id: string;
    name: string;
    headline?: string;
    type: RiskZoneType;
    lat: number;
    lon: number;
    origin: string;
    destination: string;
    score: number;
    gdelt_negative_tone?: number;
    gdeltNegativeTone?: number;
    gdelt_volume_index?: number;
    gdeltVolumeIndex?: number;
    gdelt_trend_index?: number;
    gdeltTrendIndex?: number;
    driver: string;
    recommendation: string;
    source?: string;
    updated_at?: string;
    updatedAt?: string;
    article_url?: string;
    articleUrl?: string;
    article_snippet?: string;
    articleSnippet?: string;
    article_source?: string;
    articleSource?: string;
    article_published_at?: string;
    articlePublishedAt?: string;
  }>;
}

const numberValue = (value: unknown, fallback = 0) => {
  const numeric = Number(value);
  return Number.isFinite(numeric) ? numeric : fallback;
};

export const riskZonesService = {
  async getGdeltZones(limit = 12) {
    const response = await httpClient.get<GdeltRiskZoneResponse>('/risk/gdelt-zones', {
      params: { limit },
    });

    return response.data.zones
      .map((zone): GdeltRiskZone => ({
        id: zone.id,
        name: zone.name,
        headline: zone.headline,
        type: zone.type,
        lat: numberValue(zone.lat),
        lon: numberValue(zone.lon),
        origin: zone.origin,
        destination: zone.destination,
        score: numberValue(zone.score),
        gdeltNegativeTone: numberValue(zone.gdeltNegativeTone ?? zone.gdelt_negative_tone),
        gdeltVolumeIndex: numberValue(zone.gdeltVolumeIndex ?? zone.gdelt_volume_index),
        gdeltTrendIndex: numberValue(zone.gdeltTrendIndex ?? zone.gdelt_trend_index),
        driver: zone.driver,
        recommendation: zone.recommendation,
        source: zone.source ?? response.data.source,
        updatedAt: zone.updatedAt ?? zone.updated_at ?? response.data.generatedAt ?? response.data.generated_at ?? '',
        articleUrl: zone.articleUrl ?? zone.article_url,
        articleSnippet: zone.articleSnippet ?? zone.article_snippet,
        articleSource: zone.articleSource ?? zone.article_source,
        articlePublishedAt: zone.articlePublishedAt ?? zone.article_published_at,
        articleImage: zone.articleImage ?? zone.article_image,
      }))
      .sort((left, right) => right.score - left.score);
  },
};
