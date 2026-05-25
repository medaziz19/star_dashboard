export type RequestStatus = 'pending' | 'assessed' | 'approved' | 'rejected' | 'active';

export interface User {
  id: string;
  email: string;
  name?: string;
  role: string;
}

export interface LoginResponse {
  accessToken?: string;
  access_token?: string;
  user: User;
}

export interface RiskAssessment {
  riskScore: number;
  riskCategory: string;
  breakdown?: Record<string, number>;
  predictedIncidents?: number;
  confidenceScore?: number;
  forecastData?: Record<string, unknown>;
}

export interface PremiumCalculation {
  basePremium: number;
  riskMultiplier: number;
  totalPremium: number;
  deductibles?: Record<string, number>;
  coverageOptions?: Record<string, number>;
}

export interface MonteCarloMetrics {
  var: number;
  es: number;
  extremeProbability: number;
  percentiles?: Record<string, number>;
}

export interface RequestTimelineItem {
  status: RequestStatus;
  timestamp: string;
  comment?: string;
}

export interface InsuranceRequest {
  id: string;
  clientName?: string;
  clientEmail?: string;
  transportType: string;
  status: RequestStatus;
  cargoValue: number;
  cargoType?: string;
  productCategory?: string;
  weightMt?: number;
  origin: string;
  destination: string;
  originLat?: number;
  originLon?: number;
  destinationLat?: number;
  destinationLon?: number;
  departureDate?: string;
  arrivalDate?: string;
  hazardousMaterials?: boolean;
  temperatureControlled?: boolean;
  carrierReliabilityScore?: number;
  createdAt?: string;
  updatedAt?: string;
  riskAssessment?: RiskAssessment;
  premiumCalculation?: PremiumCalculation;
  monteCarloMetrics?: MonteCarloMetrics;
  history?: RequestTimelineItem[];
}

export interface ForecastPoint {
  date: string;
  mean: number;
  lower90: number;
  upper90: number;
  volatility: number;
}

export interface ForecastResponse {
  series: ForecastPoint[];
  monteCarlo: MonteCarloMetrics;
  trendDirection: 'upward' | 'downward' | 'stable';
  volatilityClustered: boolean;
  forecastScope?: string;
  scopeDataPoints?: number;
  externalSignals?: {
    applied?: boolean;
    weatherEnabled?: boolean;
    geopoliticalEnabled?: boolean;
    weatherRiskIndex?: number;
    weatherCondition?: string;
    geopoliticalRiskScore?: number;
    gdeltNegativeTone?: number;
    gdeltVolumeIndex?: number;
    meanMultiplier?: number;
    volatilityMultiplier?: number;
    origin?: string;
    destination?: string;
  };
}

export interface ForecastModelStatus {
  chronosLoaded: boolean;
  garchLoaded: boolean;
  modelLoaded: boolean;
  dataPoints: number;
  reportAvailable: boolean;
  quality: 'baseline_plus' | 'baseline_like' | 'underperforming_baseline' | 'needs_review' | 'not_evaluated' | string;
  chronosModelName?: string;
  chronosPipeline?: string;
  generatedAt?: string;
  horizonDays?: number;
  windows?: number;
  lastBacktestMae?: number;
  bestBaselineMae?: number;
  intervalCoverage90?: number;
  monteCarloValid: boolean;
}

export interface ContractItem {
  id: string;
  policyNumber: string;
  status: 'active' | 'pending' | 'assessed' | 'expired' | 'cancelled';
  coverage: string;
  premiumPaid: number;
  validFrom: string;
  validTo: string;
  cargoValue?: number;
  route?: string;
  transportType?: string;
}

export interface AnalyticsResponse {
  totalActivePolicies: number;
  totalInsuredValue: number;
  totalPremiumCollected: number;
  averageRiskByTransport: Record<string, number>;
  incidentTrend: Array<{ label: string; value: number }>;
  modelAccuracyTrend?: Array<{ label: string; value: number }>;
  averageCargoValue?: number;
  averageRiskScore?: number;
  highRiskCount?: number;
  statusBreakdown?: Array<{ label: string; value: number }>;
}

export type ClaimStatus = 'pending' | 'approved' | 'rejected';
export type ClaimVerificationVerdict = 'verified' | 'needs_review' | 'suspicious';
export type ClaimVerificationCheck =
  | 'vessel_particulars'
  | 'position_route'
  | 'inspection'
  | 'weather'
  | 'ownership';

export interface ClaimVerificationPayload {
  vesselImo?: string;
  vesselMmsi?: string;
  vesselName?: string;
  vesselHint?: string;
  incidentDateTime: string;
  incidentLatitude: number;
  incidentLongitude: number;
  reportedLocation?: string;
  voyageOrigin?: string;
  voyageDestination?: string;
  departureDate?: string;
  arrivalDate?: string;
  claimedWeatherCondition?: string;
  analystNotes?: string;
  forceRefresh?: boolean;
  requestedChecks: ClaimVerificationCheck[];
}

export interface ClaimVerificationResult {
  request: Record<string, unknown>;
  evidence: Record<string, unknown>;
  inconsistencies: string[];
  fraudScore: number;
  verdict: ClaimVerificationVerdict;
  provider: string;
  verifiedBy: string;
  verifiedAt: string;
}

export interface ClaimItem {
  id: string;
  contratId: string;
  typeSinistre: string;
  description: string;
  dateSinistre: string;
  montantEstime: number;
  photos: string[];
  status: ClaimStatus;
  createdAt: string;
  montantRembourse?: number | null;
  commentaire?: string | null;
  verification?: ClaimVerificationResult | null;
}
