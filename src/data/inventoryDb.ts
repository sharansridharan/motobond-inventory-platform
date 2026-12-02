import {
  CATEGORY_LIST,
  INITIAL_PRODUCTS,
  type CategoryMeta,
  type StockStatus,
  type TapeCategory,
  type TapeProduct as SeedTapeProduct,
} from "./catalogSeed";
import type { TapeImageKey } from "./tapeImages";

export type { CategoryMeta, StockStatus, TapeCategory };

export interface TapeProduct extends Omit<SeedTapeProduct, "imageKey"> {
  imageKey: TapeImageKey;
}

export { CATEGORY_LIST };

export const INITIAL_CATALOG_PRODUCTS: TapeProduct[] = INITIAL_PRODUCTS as TapeProduct[];

const DB_STORAGE_KEY = "motobond_inventory_db_v1";

export function deduplicateBySku(items: TapeProduct[]): TapeProduct[] {
  const seen = new Set<string>();
  const out: TapeProduct[] = [];
  for (const item of items) {
    const key = item.sku.trim().toUpperCase();
    if (!seen.has(key)) {
      seen.add(key);
      out.push(item);
    }
  }
  return out;
}

/**
 * Reads any legacy localStorage inventory records strictly for optional migration/offline preview.
 * MongoDB via `/api/products` and `/api/inventory` is the primary source of truth.
 */
export function loadInventoryDatabase(): TapeProduct[] {
  return deduplicateBySku(INITIAL_CATALOG_PRODUCTS);
}

export function readLegacyLocalInventory(): TapeProduct[] {
  try {
    const raw = window.localStorage.getItem(DB_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? deduplicateBySku(parsed as TapeProduct[]) : [];
  } catch {
    return [];
  }
}

export function saveInventoryDatabase(items: TapeProduct[]): void {
  try {
    const deduped = deduplicateBySku(items);
    window.localStorage.setItem(DB_STORAGE_KEY, JSON.stringify(deduped));
  } catch {
    // Ignore storage quota errors
  }
}

export function getCategoryCounts(items: TapeProduct[]): Record<TapeCategory, number> {
  const counts: Record<TapeCategory, number> = {
    "Double-Sided Tapes": 0,
    "Masking Tapes": 0,
    "Foam Tapes": 0,
    "Specialty Tapes": 0,
  };
  for (const item of items) {
    counts[item.category] = (counts[item.category] ?? 0) + 1;
  }
  return counts;
}
