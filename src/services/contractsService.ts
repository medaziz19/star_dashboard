import type { ContractItem } from '../types/api';
import { httpClient } from './httpClient';

const MOCK_CONTRACTS: ContractItem[] = [
  {
    id: 'CTR-001',
    policyNumber: 'POL-M-4402',
    status: 'active',
    coverage: 'Marine Cargo - Global',
    premiumPaid: 19520,
    validFrom: '2026-01-01',
    validTo: '2026-12-31',
  },
  {
    id: 'CTR-002',
    policyNumber: 'POL-A-1183',
    status: 'active',
    coverage: 'Air Cargo - Europe/US',
    premiumPaid: 6696,
    validFrom: '2026-02-15',
    validTo: '2027-02-14',
  },
];

const toNumber = (value: unknown, fallback = 0) => {
  const numberValue = Number(value);
  return Number.isFinite(numberValue) ? numberValue : fallback;
};

const normalizeStatus = (value: unknown): ContractItem['status'] => {
  const status = String(value || '').toLowerCase();
  if (status === 'approved' || status === 'active') return 'active';
  if (status === 'rejected' || status === 'cancelled') return 'cancelled';
  if (status === 'expired') return 'expired';
  if (status === 'assessed') return 'assessed';
  return 'pending';
};

const toPolicyNumber = (item: Record<string, unknown>, index: number) => {
  const explicit = item.policyNumber ?? item.policy_number;
  if (explicit) return String(explicit);
  const id = String(item.id ?? item._id ?? index + 1);
  return `POL-${id.slice(-6).toUpperCase()}`;
};

const toCoverage = (item: Record<string, unknown>) => {
  const explicit = item.coverage;
  if (explicit) return String(explicit);
  const transport = String(item.transportType ?? item.transport_type ?? 'Cargo');
  const cargo = String(item.cargoType ?? item.cargo_type ?? 'General cargo');
  return `${transport.charAt(0).toUpperCase()}${transport.slice(1)} - ${cargo}`;
};

const normalizeContract = (item: Record<string, unknown>, index: number): ContractItem => {
  const id = String(item.id ?? item._id ?? `contract-${index}`);
  const cargoValue = toNumber(item.cargoValue ?? item.cargo_value);
  const premium =
    item.premiumPaid ??
    item.premium_paid ??
    (item.premiumCalculation as Record<string, unknown> | undefined)?.totalPremium ??
    (item.premiumCalculation as Record<string, unknown> | undefined)?.total_premium;
  const premiumPaid = toNumber(premium, cargoValue * 0.015);
  const validFrom = String(item.validFrom ?? item.valid_from ?? item.departureDate ?? item.departure_date ?? item.createdAt ?? new Date().toISOString());
  const validTo = String(item.validTo ?? item.valid_to ?? item.arrivalDate ?? item.arrival_date ?? item.updatedAt ?? validFrom);
  const origin = String(item.origin ?? '');
  const destination = String(item.destination ?? '');

  return {
    id,
    policyNumber: toPolicyNumber(item, index),
    status: normalizeStatus(item.status),
    coverage: toCoverage(item),
    premiumPaid,
    validFrom,
    validTo,
    cargoValue,
    route: origin && destination ? `${origin} -> ${destination}` : undefined,
    transportType: String(item.transportType ?? item.transport_type ?? ''),
  };
};

export const contractsService = {
  async getContracts() {
    try {
      const response = await httpClient.get<Record<string, unknown>[]>('/contracts');
      return response.data.map(normalizeContract);
    } catch {
      return MOCK_CONTRACTS;
    }
  },
  async getContractPdf(contractId: string) {
    try {
      const response = await httpClient.get<{ url: string }>(`/contracts/${contractId}/pdf`);
      return response.data.url;
    } catch {
      return undefined;
    }
  },
};
