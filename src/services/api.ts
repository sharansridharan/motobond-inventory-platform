import type { TapeProduct } from "../data/catalogSeed";
import type { CreateVendorInput, VendorRecord } from "../data/vendorSeed";

function normalizeApiBaseUrl(rawUrl?: string): string {
  const trimmed = String(rawUrl || "http://localhost:5000/api")
    .trim()
    .replace(/\/+$/, "");
  if (!trimmed) {
    return "http://localhost:5000/api";
  }
  return trimmed.endsWith("/api") ? trimmed : `${trimmed}/api`;
}

const API_BASE_URL = normalizeApiBaseUrl(import.meta.env.VITE_API_BASE_URL);

const TOKEN_STORAGE_KEY = "motobond_auth_token";
const USER_STORAGE_KEY = "motobond_auth_user";

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: "Admin" | "Employee";
  status: "Active" | "Inactive";
}

export interface ApiRoll {
  _id?: string;
  rollId: string;
  sku: string;
  originalLength: number;
  remainingLength: number;
  status: "Available" | "Partial" | "Depleted";
  receivedDate: string;
}

export interface ApiStockMovement {
  _id: string;
  sku: string;
  productName: string;
  rollId: string;
  transactionType: "Stock receipt" | "Tape cut" | "Adjustment";
  quantityChange: number;
  previousStock: number;
  updatedStock: number;
  rollsDelta: number;
  operatorName: string;
  description: string;
  timestamp: string;
  createdAt: string;
}

export interface ApiPurchaseReceipt {
  _id: string;
  poNumber: string;
  invoiceNumber: string;
  vendor?: string;
  vendorName: string;
  sku: string;
  productName: string;
  purchaseDate: string;
  quantityRolls: number;
  totalMetres: number;
  rollDetails: Array<{ rollId: string; lengthMetres: number }>;
  unitCost: number;
  offerDetails: string;
  materialNotes: string;
  totalAmount: number;
  createdAt: string;
}

export interface ApiEnquiry {
  _id: string;
  fullName: string;
  company: string;
  workEmail: string;
  phone: string;
  topic: string;
  message: string;
  submittedAt: string;
}

export class ApiError extends Error {
  public readonly status: number;
  public readonly code: string;

  constructor(message: string, status = 500, code = "API_ERROR") {
    super(message);
    this.status = status;
    this.code = code;
  }
}

let memoryToken: string | null = null;
let unauthorizedHandler: (() => void) | null = null;

export function setUnauthorizedHandler(handler: (() => void) | null): void {
  unauthorizedHandler = handler;
}

export function getAuthToken(): string | null {
  if (memoryToken) return memoryToken;
  try {
    const stored = window.sessionStorage.getItem(TOKEN_STORAGE_KEY);
    memoryToken = stored;
    return stored;
  } catch {
    return null;
  }
}

export function setAuthSession(token: string, user: AuthUser): void {
  memoryToken = token;
  try {
    window.sessionStorage.setItem(TOKEN_STORAGE_KEY, token);
    window.sessionStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
  } catch {
    // Ignore storage restriction
  }
}

export function getStoredAuthUser(): AuthUser | null {
  try {
    const raw = window.sessionStorage.getItem(USER_STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as AuthUser;
  } catch {
    return null;
  }
}

export function clearAuthSession(): void {
  memoryToken = null;
  try {
    window.sessionStorage.removeItem(TOKEN_STORAGE_KEY);
    window.sessionStorage.removeItem(USER_STORAGE_KEY);
  } catch {
    // Ignore storage restriction
  }
}

interface ApiEnvelope<T> {
  success: boolean;
  data: T;
  meta?: Record<string, unknown>;
  error?: { code?: string; message?: string };
}

async function requestJson<T>(
  path: string,
  options: RequestInit & { auth?: boolean } = {},
): Promise<ApiEnvelope<T>> {
  const { auth = true, headers: extraHeaders, ...init } = options;
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(extraHeaders as Record<string, string> | undefined),
  };

  if (auth) {
    const token = getAuthToken();
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
  }

  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...init,
      headers,
    });
  } catch {
    throw new ApiError(
      `Unable to reach Motobond backend API at ${API_BASE_URL}. Ensure the server is running.`,
      0,
      "NETWORK_ERROR",
    );
  }

  let body: ApiEnvelope<T> | null = null;
  try {
    body = (await response.json()) as ApiEnvelope<T>;
  } catch {
    body = null;
  }

  if (!response.ok || !body?.success) {
    if (response.status === 401 && auth) {
      clearAuthSession();
      unauthorizedHandler?.();
    }
    const errMsg =
      body?.error?.message || `Request failed with HTTP ${response.status}`;
    const errCode = body?.error?.code || "API_ERROR";
    throw new ApiError(errMsg, response.status, errCode);
  }

  return body;
}

export const authApi = {
  async login(payload: {
    email: string;
    password: string;
    portal?: "employee" | "admin";
  }): Promise<{ token: string; user: AuthUser }> {
    const res = await requestJson<{ token: string; user: AuthUser }>("/auth/login", {
      method: "POST",
      auth: false,
      body: JSON.stringify(payload),
    });
    setAuthSession(res.data.token, res.data.user);
    return res.data;
  },

  async openPortalSession(
    portal: "employee" | "admin",
  ): Promise<{ token: string; user: AuthUser }> {
    const res = await requestJson<{ token: string; user: AuthUser }>("/auth/portal-session", {
      method: "POST",
      auth: false,
      body: JSON.stringify({ portal }),
    });
    setAuthSession(res.data.token, res.data.user);
    return res.data;
  },

  async logout(): Promise<void> {
    try {
      if (getAuthToken()) {
        await requestJson<{ loggedOut: boolean }>("/auth/logout", { method: "POST" });
      }
    } finally {
      clearAuthSession();
    }
  },

  async me(): Promise<AuthUser> {
    const res = await requestJson<AuthUser>("/auth/me");
    return res.data;
  },
};

export const healthApi = {
  async check() {
    const res = await requestJson<{
      service: string;
      uptimeSeconds: number;
      database: { status: string; connected: boolean; databaseName: string | null };
    }>("/health", { auth: false });
    return res.data;
  },
};

export const productsApi = {
  async list(params?: { q?: string; category?: string; status?: string }): Promise<TapeProduct[]> {
    const search = new URLSearchParams();
    if (params?.q) search.set("q", params.q);
    if (params?.category) search.set("category", params.category);
    if (params?.status) search.set("status", params.status);
    search.set("limit", "500");
    const qs = search.toString();
    const res = await requestJson<TapeProduct[]>(`/products${qs ? `?${qs}` : ""}`, {
      auth: false,
    });
    return res.data;
  },

  async getById(idOrSku: string) {
    const res = await requestJson<{ product: TapeProduct; rolls: ApiRoll[] }>(
      `/products/${encodeURIComponent(idOrSku)}`,
      { auth: false },
    );
    return res.data;
  },

  async create(product: Omit<TapeProduct, "id" | "unitValue" | "minimumMetres" | "status">) {
    const res = await requestJson<TapeProduct>("/products", {
      method: "POST",
      body: JSON.stringify(product),
    });
    return res.data;
  },

  async update(skuOrId: string, patch: Partial<TapeProduct>) {
    const res = await requestJson<TapeProduct>(
      `/products/${encodeURIComponent(skuOrId)}`,
      {
        method: "PUT",
        body: JSON.stringify(patch),
      },
    );
    return res.data;
  },

  async remove(skuOrId: string) {
    const res = await requestJson<{ deleted: boolean; sku: string }>(
      `/products/${encodeURIComponent(skuOrId)}`,
      { method: "DELETE" },
    );
    return res.data;
  },
};

export const vendorsApi = {
  async list(): Promise<VendorRecord[]> {
    const res = await requestJson<VendorRecord[]>("/vendors");
    return res.data;
  },

  async getById(id: string): Promise<VendorRecord> {
    const res = await requestJson<VendorRecord>(`/vendors/${encodeURIComponent(id)}`);
    return res.data;
  },

  async create(input: CreateVendorInput): Promise<VendorRecord> {
    const res = await requestJson<VendorRecord>("/vendors", {
      method: "POST",
      body: JSON.stringify(input),
    });
    return res.data;
  },

  async update(
    vendorId: string,
    patch: Partial<Omit<VendorRecord, "vendorId" | "createdAt">>,
  ): Promise<VendorRecord> {
    const res = await requestJson<VendorRecord>(
      `/vendors/${encodeURIComponent(vendorId)}`,
      {
        method: "PUT",
        body: JSON.stringify(patch),
      },
    );
    return res.data;
  },

  async remove(vendorId: string) {
    const res = await requestJson<{ deleted: boolean; vendorId: string }>(
      `/vendors/${encodeURIComponent(vendorId)}`,
      { method: "DELETE" },
    );
    return res.data;
  },
};

export const inventoryApi = {
  async get() {
    const res = await requestJson<{ products: TapeProduct[]; activeRolls: ApiRoll[] }>(
      "/inventory",
    );
    return res.data;
  },

  async summary() {
    const res = await requestJson<Record<string, unknown>>("/stock/summary");
    return res.data;
  },

  async receiveStock(payload: {
    sku: string;
    rollsAdded: number;
    metresAdded?: number;
    vendorId?: string;
    vendorName?: string;
    purchaseDate?: string;
    poNumber?: string;
    invoiceNumber?: string;
    unitCost?: number;
    offerDetails?: string;
    materialNotes?: string;
  }) {
    const res = await requestJson<{
      product: TapeProduct;
      receipt: ApiPurchaseReceipt;
      rolls: ApiRoll[];
      movement: ApiStockMovement;
    }>("/stock/receive", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    return res.data;
  },

  async lowStockAlerts() {
    const res = await requestJson<
      Array<{ product: TapeProduct; effectiveStatus: "Low" | "Critical" | "Out of Stock" }>
    >("/alerts/low-stock");
    return res.data;
  },
};

export const cutsApi = {
  async list(sku?: string) {
    const qs = sku ? `?sku=${encodeURIComponent(sku)}` : "";
    const res = await requestJson<{ cuts: ApiStockMovement[]; rolls: ApiRoll[] }>(`/cuts${qs}`);
    return res.data;
  },

  async create(payload: {
    sku: string;
    rollId: string;
    cutMetres: number;
    operatorName?: string;
    cuttingDate?: string;
  }) {
    const res = await requestJson<{
      product: TapeProduct;
      roll: ApiRoll;
      movement: ApiStockMovement;
    }>("/cuts", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    return res.data;
  },
};

export const movementsApi = {
  async list(params?: { q?: string; type?: string; sku?: string; limit?: number }) {
    const search = new URLSearchParams();
    if (params?.q) search.set("q", params.q);
    if (params?.type) search.set("type", params.type);
    if (params?.sku) search.set("sku", params.sku);
    search.set("limit", String(params?.limit ?? 200));
    const res = await requestJson<ApiStockMovement[]>(`/movements?${search.toString()}`);
    return res.data;
  },
};

export const purchasesApi = {
  async list(params?: { q?: string; sku?: string }) {
    const search = new URLSearchParams();
    if (params?.q) search.set("q", params.q);
    if (params?.sku) search.set("sku", params.sku);
    search.set("limit", "200");
    const res = await requestJson<ApiPurchaseReceipt[]>(`/purchases?${search.toString()}`);
    return res.data;
  },
};

export const enquiriesApi = {
  async submit(payload: {
    fullName: string;
    company: string;
    workEmail: string;
    phone?: string;
    topic?: string;
    message: string;
  }) {
    const res = await requestJson<ApiEnquiry>("/enquiries", {
      method: "POST",
      auth: false,
      body: JSON.stringify(payload),
    });
    return res.data;
  },
};
