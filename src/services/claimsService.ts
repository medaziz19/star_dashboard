import type { ClaimItem, ClaimVerificationPayload } from '../types/api';
import { httpClient } from './httpClient';

const MOCK_CLAIMS: ClaimItem[] = [
  {
    id: 'CLM-2024-0892',
    contratId: 'CTR-001',
    typeSinistre: 'Cargo Damage',
    description: 'Container water damage during transit.',
    dateSinistre: '2026-03-21T09:15:00Z',
    montantEstime: 485000,
    photos: [],
    status: 'pending',
    createdAt: '2026-03-22T11:00:00Z',
    verification: null,
  },
  {
    id: 'CLM-2024-0891',
    contratId: 'CTR-002',
    typeSinistre: 'Delay Incident',
    description: 'Airport disruption claim due to severe weather.',
    dateSinistre: '2026-03-18T05:30:00Z',
    montantEstime: 125000,
    photos: [],
    status: 'pending',
    createdAt: '2026-03-18T12:20:00Z',
    verification: null,
  },
];

export const claimsService = {
  async getClaims() {
    try {
      const response = await httpClient.get<ClaimItem[]>('/claims');
      return response.data;
    } catch {
      return MOCK_CLAIMS;
    }
  },
  async getClaimById(id: string) {
    try {
      const response = await httpClient.get<ClaimItem>(`/claims/${id}`);
      return response.data;
    } catch {
      return MOCK_CLAIMS.find((claim) => claim.id === id) ?? MOCK_CLAIMS[0];
    }
  },
  async verifyClaim(id: string, payload: ClaimVerificationPayload) {
    try {
      const response = await httpClient.post<ClaimItem>(`/claims/${id}/verify`, payload);
      return response.data;
    } catch {
      const existing = MOCK_CLAIMS.find((claim) => claim.id === id) ?? MOCK_CLAIMS[0];
      const fallbackClaim: ClaimItem = {
        ...existing,
        verification: {
          request: payload as unknown as Record<string, unknown>,
          evidence: { source: 'demo-fallback' },
          inconsistencies: [],
          fraudScore: 0.21,
          verdict: 'verified',
          provider: 'demo',
          verifiedBy: 'system',
          verifiedAt: new Date().toISOString(),
        },
      };
      return fallbackClaim;
    }
  },
};
