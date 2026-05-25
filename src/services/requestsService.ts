import type { InsuranceRequest, RequestStatus } from '../types/api';
import { httpClient } from './httpClient';

export interface RequestFilters {
  status?: RequestStatus | '';
  transportType?: string;
  fromDate?: string;
  toDate?: string;
  page?: number;
  limit?: number;
}

export const requestsService = {
  async getRequests(filters: RequestFilters = {}) {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        params.append(key, String(value));
      }
    });
    const response = await httpClient.get<InsuranceRequest[]>('/requests', {
      params,
    });
    return response.data;
  },
  async getRequestById(id: string) {
    const response = await httpClient.get<InsuranceRequest>(`/requests/${id}`);
    return response.data;
  },
  async assessRequest(id: string) {
    await httpClient.post(`/risk/assess/${id}`);
  },
  async validateRequest(
    requestId: string,
    payload: {
      approved: boolean;
      reason?: string;
      overrideRiskScore?: number;
      overridePremium?: number;
    },
  ) {
    await httpClient.post(`/admin/validate/${requestId}`, {
      action: payload.approved ? 'approve' : 'reject',
      notes: payload.reason,
      overrideRiskScore: payload.overrideRiskScore,
      overridePremium: payload.overridePremium,
    });
  },
};
