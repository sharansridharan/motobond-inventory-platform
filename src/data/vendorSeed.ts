export type VendorStatus = "Active" | "Inactive";

export interface VendorRecord {
  vendorId: string;
  companyName: string;
  contactPerson: string;
  phone: string;
  email: string;
  address: string;
  gstNumber: string;
  paymentTerms: string;
  status: VendorStatus;
  notes: string;
  associatedProductSkus: string[];
  createdAt: string;
  updatedAt: string;
}

export interface CreateVendorInput {
  vendorId?: string;
  companyName: string;
  contactPerson: string;
  phone: string;
  email: string;
  address: string;
  gstNumber: string;
  paymentTerms: string;
  status: VendorStatus;
  notes: string;
  associatedProductSkus?: string[];
}

export const INITIAL_VENDORS: VendorRecord[] = [
  {
    vendorId: "VND-1001",
    companyName: "Adhesive Materials Co.",
    contactPerson: "Rajesh Kulkarni",
    phone: "+91 98204 55120",
    email: "supply@adhesivematerials.in",
    address: "Plot 42, MIDC Bhosari Industrial Area, Pune, Maharashtra 411026",
    gstNumber: "27AAACA8421K1Z5",
    paymentTerms: "Net 30",
    status: "Active",
    notes: "Primary Tier-1 supplier for PET carriers, acrylic transfer films & siliconized liners.",
    associatedProductSkus: ["MB-DS-001", "MB-DS-004", "MB-FM-001", "MB-SP-001"],
    createdAt: "2026-01-12T09:30:00.000Z",
    updatedAt: "2026-11-18T11:15:00.000Z",
  },
  {
    vendorId: "VND-1002",
    companyName: "Prime Polymer Supply",
    contactPerson: "Meera Nair",
    phone: "+91 98450 77318",
    email: "orders@primepolymers.co.in",
    address: "18B Peenya Industrial Estate Phase II, Bengaluru, Karnataka 560058",
    gstNumber: "29AABCP5190L1Z2",
    paymentTerms: "Net 45",
    status: "Active",
    notes: "Closed-cell EPDM, EVA & PE foam jumbo log rolls; 7-day scheduled dispatch.",
    associatedProductSkus: ["MB-FM-002", "MB-FM-006", "MB-MK-003"],
    createdAt: "2026-02-04T10:15:00.000Z",
    updatedAt: "2026-11-22T14:40:00.000Z",
  },
  {
    vendorId: "VND-1003",
    companyName: "Industrial Films Ltd.",
    contactPerson: "Vikram Desai",
    phone: "+91 98251 39044",
    email: "dispatch@industrialfilms.in",
    address: "Survey 114, Sanand GIDC Estate, Ahmedabad, Gujarat 382110",
    gstNumber: "24AAACI7734E1Z9",
    paymentTerms: "Net 30",
    status: "Active",
    notes: "Polyimide Kapton, dead-soft aluminium foil & surface protection film coils.",
    associatedProductSkus: ["MB-SP-002", "MB-SP-005", "MB-MK-001"],
    createdAt: "2026-03-19T08:45:00.000Z",
    updatedAt: "2026-11-29T16:05:00.000Z",
  },
  {
    vendorId: "VND-1004",
    companyName: "Crepe Kraft Converters LLP",
    contactPerson: "Ananya Chatterjee",
    phone: "+91 98301 64219",
    email: "procurement@crepekraft.in",
    address: "Unit 9, Dankuni Industrial Park, Howrah, West Bengal 711224",
    gstNumber: "19AAFCC2891M1Z7",
    paymentTerms: "Net 15",
    status: "Inactive",
    notes: "Secondary saturated crepe & green polyester masking liner converter.",
    associatedProductSkus: ["MB-MK-002", "MB-MK-007"],
    createdAt: "2026-04-08T12:00:00.000Z",
    updatedAt: "2026-10-14T09:20:00.000Z",
  },
];

export function generateNextVendorId(existing: Array<{ vendorId: string }>): string {
  let maxNum = 1000;
  for (const v of existing) {
    const match = /^VND-(\d+)$/i.exec(v.vendorId.trim());
    if (match) {
      const parsed = Number.parseInt(match[1], 10);
      if (Number.isFinite(parsed) && parsed > maxNum) {
        maxNum = parsed;
      }
    }
  }
  let candidate = `VND-${maxNum + 1}`;
  const used = new Set(existing.map((v) => v.vendorId.toUpperCase()));
  while (used.has(candidate)) {
    maxNum += 1;
    candidate = `VND-${maxNum + 1}`;
  }
  return candidate;
}

export function validateVendorFields(input: Partial<CreateVendorInput>): Record<string, string> {
  const errors: Record<string, string> = {};
  if (!String(input.companyName ?? "").trim()) {
    errors.companyName = "Vendor / Company Name is required.";
  }
  if (!String(input.contactPerson ?? "").trim()) {
    errors.contactPerson = "Contact Person Name is required.";
  }
  const cleanPhone = String(input.phone ?? "").replace(/[\s\-()]/g, "");
  if (!cleanPhone || !/^\+?\d{7,15}$/.test(cleanPhone)) {
    errors.phone = "Enter a valid phone number (7–15 digits).";
  }
  const cleanEmail = String(input.email ?? "").trim();
  if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    errors.email = "Enter a valid email address.";
  }
  if (!String(input.address ?? "").trim()) {
    errors.address = "Company Address is required.";
  }
  const cleanGst = String(input.gstNumber ?? "").trim().toUpperCase();
  if (!cleanGst) {
    errors.gstNumber = "GST Number is required.";
  } else if (!/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/.test(cleanGst)) {
    errors.gstNumber = "Enter a valid 15-character GSTIN (e.g. 27AAACA8421K1Z5).";
  }
  if (!String(input.paymentTerms ?? "").trim()) {
    errors.paymentTerms = "Payment Terms are required.";
  }
  return errors;
}
