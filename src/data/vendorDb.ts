import {
  INITIAL_VENDORS,
  generateNextVendorId,
  validateVendorFields,
  type CreateVendorInput,
  type VendorRecord,
  type VendorStatus,
} from "./vendorSeed";
import { vendorsApi } from "../services/api";

export {
  INITIAL_VENDORS,
  generateNextVendorId,
  validateVendorFields,
  type CreateVendorInput,
  type VendorRecord,
  type VendorStatus,
};

const VENDOR_DB_KEY = "motobond_vendors_db_v1";

export function loadVendorDatabase(): VendorRecord[] {
  return INITIAL_VENDORS;
}

export function readLegacyLocalVendors(): VendorRecord[] {
  try {
    const raw = window.localStorage.getItem(VENDOR_DB_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? (parsed as VendorRecord[]) : [];
  } catch {
    return [];
  }
}

export function saveVendorDatabase(_vendors: VendorRecord[]): void {
  // Persisted on backend MongoDB via `/api/vendors`; localStorage is no longer primary store.
}

export const vendorApi = {
  async list(): Promise<VendorRecord[]> {
    return vendorsApi.list();
  },

  async create(input: CreateVendorInput): Promise<VendorRecord> {
    const errors = validateVendorFields(input);
    if (Object.keys(errors).length > 0) {
      throw new Error(Object.values(errors)[0]);
    }
    return vendorsApi.create(input);
  },

  async update(
    vendorId: string,
    patch: Partial<Omit<VendorRecord, "vendorId" | "createdAt">>,
  ): Promise<VendorRecord> {
    return vendorsApi.update(vendorId, patch);
  },

  async remove(vendorId: string): Promise<{ deleted: boolean; vendorId: string }> {
    return vendorsApi.remove(vendorId);
  },
};
