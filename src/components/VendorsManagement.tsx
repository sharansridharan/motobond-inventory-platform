import { useMemo, useState } from "react";
import {
  Building2,
  CheckCircle2,
  Edit3,
  FileText,
  Hash,
  Link2,
  Mail,
  MapPin,
  Phone,
  Plus,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  UserCheck,
  Users,
  X,
} from "lucide-react";
import type { TapeProduct } from "../data/inventoryDb";
import {
  generateNextVendorId,
  validateVendorFields,
  vendorApi,
  type CreateVendorInput,
  type VendorRecord,
  type VendorStatus,
} from "../data/vendorDb";
import {
  ActiveSupplierArt,
  ContactHubArt,
  InactiveSupplierArt,
  PartnershipContractArt,
  ProcurementLinkArt,
  TotalVendorsNetworkArt,
  VendorLogisticsCanvas,
} from "./VendorIllustrations";

interface VendorsManagementProps {
  vendors: VendorRecord[];
  products: TapeProduct[];
  onVendorsChange: (nextVendors: VendorRecord[]) => void;
  onNavigatePurchaseHistory?: () => void;
  notify: (message: string) => void;
}

const PAYMENT_TERMS_OPTIONS = [
  "Immediate / Advance",
  "Net 15",
  "Net 30",
  "Net 45",
  "Net 60",
];

function createEmptyForm(existingVendors: VendorRecord[]): CreateVendorInput {
  return {
    vendorId: generateNextVendorId(existingVendors),
    companyName: "",
    contactPerson: "",
    phone: "",
    email: "",
    address: "",
    gstNumber: "",
    paymentTerms: "Net 30",
    status: "Active",
    notes: "",
    associatedProductSkus: [],
  };
}

export function VendorsManagement({
  vendors,
  products,
  onVendorsChange,
  onNavigatePurchaseHistory,
  notify,
}: VendorsManagementProps) {
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"All statuses" | VendorStatus>(
    "All statuses"
  );

  // Registration & Edit form modal state
  const [formOpen, setFormOpen] = useState(false);
  const [formMode, setFormMode] = useState<"create" | "edit">("create");
  const [editingVendorId, setEditingVendorId] = useState<string | null>(null);
  const [formState, setFormState] = useState<CreateVendorInput>(() =>
    createEmptyForm(vendors)
  );
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  // View details / Associate products modal state
  const [selectedVendor, setSelectedVendor] = useState<VendorRecord | null>(null);
  const [associatingVendor, setAssociatingVendor] = useState<VendorRecord | null>(null);
  const [skuSearch, setSkuSearch] = useState("");
  const [draftSkus, setDraftSkus] = useState<string[]>([]);

  const stats = useMemo(() => {
    let activeCount = 0;
    let inactiveCount = 0;
    let totalLinks = 0;
    let gstVerifiedCount = 0;
    for (const v of vendors) {
      if (v.status === "Active") activeCount += 1;
      else inactiveCount += 1;
      totalLinks += v.associatedProductSkus.length;
      if (v.gstNumber.trim().length === 15) gstVerifiedCount += 1;
    }
    return {
      total: vendors.length,
      active: activeCount,
      inactive: inactiveCount,
      totalLinks,
      gstVerifiedCount,
    };
  }, [vendors]);

  const filteredVendors = useMemo(() => {
    const q = query.trim().toLowerCase();
    return vendors.filter((v) => {
      const matchQuery =
        !q ||
        v.companyName.toLowerCase().includes(q) ||
        v.vendorId.toLowerCase().includes(q) ||
        v.contactPerson.toLowerCase().includes(q) ||
        v.email.toLowerCase().includes(q) ||
        v.phone.toLowerCase().includes(q) ||
        v.gstNumber.toLowerCase().includes(q);
      const matchStatus = statusFilter === "All statuses" || v.status === statusFilter;
      return matchQuery && matchStatus;
    });
  }, [vendors, query, statusFilter]);

  const openAddVendorForm = () => {
    setFormMode("create");
    setEditingVendorId(null);
    setFormState(createEmptyForm(vendors));
    setFieldErrors({});
    setFormOpen(true);
  };

  const openEditVendorForm = (vendor: VendorRecord) => {
    setFormMode("edit");
    setEditingVendorId(vendor.vendorId);
    setFormState({
      vendorId: vendor.vendorId,
      companyName: vendor.companyName,
      contactPerson: vendor.contactPerson,
      phone: vendor.phone,
      email: vendor.email,
      address: vendor.address,
      gstNumber: vendor.gstNumber,
      paymentTerms: vendor.paymentTerms,
      status: vendor.status,
      notes: vendor.notes,
      associatedProductSkus: vendor.associatedProductSkus,
    });
    setFieldErrors({});
    setSelectedVendor(null);
    setFormOpen(true);
  };

  const closeForm = () => {
    if (saving) return;
    setFormOpen(false);
    setFieldErrors({});
  };

  const handleSaveVendor = async (e: React.FormEvent) => {
    e.preventDefault();
    const errors = validateVendorFields(formState);
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setSaving(true);
    try {
      if (formMode === "create") {
        await vendorApi.create(formState);
        const refreshed = await vendorApi.list();
        onVendorsChange(refreshed);
        setFormOpen(false);
        notify(`Vendor ${formState.companyName.trim()} (${formState.vendorId}) registered.`);
      } else if (editingVendorId) {
        await vendorApi.update(editingVendorId, {
          companyName: formState.companyName,
          contactPerson: formState.contactPerson,
          phone: formState.phone,
          email: formState.email,
          address: formState.address,
          gstNumber: formState.gstNumber,
          paymentTerms: formState.paymentTerms,
          status: formState.status,
          notes: formState.notes,
        });
        const refreshed = await vendorApi.list();
        onVendorsChange(refreshed);
        setFormOpen(false);
        notify(`Updated supplier details for ${formState.companyName.trim()}.`);
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to save vendor record.";
      setFieldErrors({ companyName: msg });
    } finally {
      setSaving(false);
    }
  };

  const handleToggleStatus = async (vendor: VendorRecord) => {
    try {
      const nextStatus: VendorStatus = vendor.status === "Active" ? "Inactive" : "Active";
      const updated = await vendorApi.update(vendor.vendorId, { status: nextStatus });
      const refreshed = await vendorApi.list();
      onVendorsChange(refreshed);
      if (selectedVendor?.vendorId === vendor.vendorId) {
        setSelectedVendor(updated);
      }
      notify(`${vendor.companyName} marked as ${nextStatus}.`);
    } catch (err) {
      notify(err instanceof Error ? err.message : "Failed to update vendor status.");
    }
  };

  const openAssociateProducts = (vendor: VendorRecord) => {
    setAssociatingVendor(vendor);
    setDraftSkus(vendor.associatedProductSkus);
    setSkuSearch("");
  };

  const handleSaveAssociations = async () => {
    if (!associatingVendor) return;
    try {
      await vendorApi.update(associatingVendor.vendorId, {
        associatedProductSkus: draftSkus,
      });
      const refreshed = await vendorApi.list();
      onVendorsChange(refreshed);
      notify(
        `Saved ${draftSkus.length} associated product SKUs for ${associatingVendor.companyName}.`
      );
      setAssociatingVendor(null);
    } catch (err) {
      notify(err instanceof Error ? err.message : "Failed to update associated SKUs.");
    }
  };

  const matchingCatalogProducts = useMemo(() => {
    const q = skuSearch.trim().toLowerCase();
    return products
      .filter(
        (p) =>
          !q ||
          p.name.toLowerCase().includes(q) ||
          p.sku.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q)
      )
      .slice(0, 40);
  }, [products, skuSearch]);

  return (
    <div className="vendors-stage vendors-stage--rich">
      {/* Layered Industrial Background Visuals */}
      <div className="vendors-bg" aria-hidden="true">
        <div className="vendors-bg-grid" />
        <div className="vendors-bg-hatch" />
        <div className="vendors-bg-glow vendors-bg-glow--tr" />
        <div className="vendors-bg-glow vendors-bg-glow--bl" />
        <svg
          className="vendors-bg-waves"
          viewBox="0 0 1440 320"
          fill="none"
          preserveAspectRatio="none"
        >
          <path
            d="M-40 240C240 165 510 290 810 190C1110 90 1290 195 1500 120"
            stroke="#fd3706"
            strokeOpacity="0.12"
            strokeWidth="2.4"
          />
          <path
            d="M-40 272C260 200 540 315 840 215C1140 115 1310 220 1500 148"
            stroke="#222026"
            strokeOpacity="0.06"
            strokeWidth="1.5"
            strokeDasharray="7 7"
          />
        </svg>
      </div>

      {/* Header Section */}
      <div className="page-intro vendors-page-intro">
        <div className="vendors-intro-copy">
          <span className="vendors-eyebrow">SUPPLIER NETWORK · ADMIN WORKSPACE</span>
          <h2>Vendors</h2>
          <p>
            Manage approved material suppliers, contact records, GST compliance and associated
            product purchasing.
          </p>
        </div>
        <div className="vendors-header-actions">
          {onNavigatePurchaseHistory && (
            <button
              type="button"
              className="btn-secondary vendors-secondary-btn"
              onClick={onNavigatePurchaseHistory}
            >
              <FileText size={15} /> Purchase History
            </button>
          )}
          <button
            type="button"
            className="btn-primary vendors-add-btn"
            onClick={openAddVendorForm}
          >
            <Plus size={16} /> Add Vendor
          </button>
        </div>
      </div>

      {/* Vendor Statistics Cards with 3D Illustrations & Green/Red Status Accents */}
      <div className="vendors-kpi-grid" aria-label="Vendor directory summary">
        <article className="vendors-kpi-card vendors-kpi-card--total">
          <div className="vendors-kpi-body">
            <div className="vendors-kpi-top">
              <span>Total Vendors</span>
              <Users size={15} />
            </div>
            <strong>{stats.total}</strong>
            <small>Independent supplier accounts</small>
          </div>
          <TotalVendorsNetworkArt />
        </article>

        <article
          className="vendors-kpi-card vendors-kpi-card--active"
          onClick={() => setStatusFilter("Active")}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") setStatusFilter("Active");
          }}
        >
          <div className="vendors-kpi-body">
            <div className="vendors-kpi-top">
              <span className="vendors-status-heading">
                <i className="vendors-indicator-dot is-green" aria-hidden="true" /> Active Suppliers
              </span>
              <CheckCircle2 size={15} />
            </div>
            <strong>{stats.active}</strong>
            <small>Approved for raw material POs</small>
          </div>
          <ActiveSupplierArt />
        </article>

        <article
          className="vendors-kpi-card vendors-kpi-card--inactive"
          onClick={() => setStatusFilter("Inactive")}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") setStatusFilter("Inactive");
          }}
        >
          <div className="vendors-kpi-body">
            <div className="vendors-kpi-top">
              <span className="vendors-status-heading">
                <i className="vendors-indicator-dot is-red" aria-hidden="true" /> Inactive Suppliers
              </span>
              <ShieldCheck size={15} />
            </div>
            <strong>{stats.inactive}</strong>
            <small>Archived or paused contracts</small>
          </div>
          <InactiveSupplierArt />
        </article>

        <article className="vendors-kpi-card vendors-kpi-card--orange">
          <div className="vendors-kpi-body">
            <div className="vendors-kpi-top">
              <span>Linked Products</span>
              <Link2 size={15} />
            </div>
            <strong>{stats.totalLinks}</strong>
            <small>Associated tape SKUs mapped</small>
          </div>
          <ProcurementLinkArt />
        </article>
      </div>

      {/* Vendor Logistics, Partnership & Contact Hub Showcase Strip */}
      <div className="vendors-showcase-grid" aria-label="Vendor supply logistics and procurement overview">
        <section className="vendors-logistics-panel">
          <div className="vendors-panel-head">
            <div>
              <span className="vendors-panel-tag">SUPPLY &amp; LOGISTICS NETWORK</span>
              <h3>Vendor Warehouses &amp; Incoming Dispatch</h3>
            </div>
            <span className="vendors-live-badge">
              <i /> {stats.active} Active Channels
            </span>
          </div>
          <div className="vendors-logistics-stage">
            <VendorLogisticsCanvas />
          </div>
          <div className="vendors-logistics-footer">
            <span>Supplier Hubs Connected: {stats.total}</span>
            <span>GST Verified: {stats.gstVerifiedCount} / {stats.total}</span>
            <span>Linked Tape SKUs: {stats.totalLinks}</span>
          </div>
        </section>

        <div className="vendors-side-stack">
          <article className="vendors-feature-card">
            <div className="vendors-feature-copy">
              <span className="vendors-panel-tag">BUSINESS PARTNERSHIP</span>
              <strong>Supplier Registration &amp; Compliance</strong>
              <p>
                Onboard verified adhesive film, foam and kraft core suppliers independently from
                product stock entries.
              </p>
              <button
                type="button"
                className="vendors-inline-cta"
                onClick={openAddVendorForm}
              >
                <Plus size={14} /> Register New Supplier
              </button>
            </div>
            <PartnershipContractArt />
          </article>

          <article className="vendors-feature-card vendors-feature-card--contact">
            <div className="vendors-feature-copy">
              <span className="vendors-panel-tag">CONTACT &amp; PROCUREMENT HUB</span>
              <strong>Quick Filter &amp; Representative Directory</strong>
              <p>
                Switch between active approved vendors and inactive contracts or associate SKUs for
                purchasing orders.
              </p>
              <div className="vendors-quick-filter-pills">
                <button
                  type="button"
                  className={statusFilter === "All statuses" ? "is-selected" : ""}
                  onClick={() => setStatusFilter("All statuses")}
                >
                  All ({stats.total})
                </button>
                <button
                  type="button"
                  className={`is-green ${statusFilter === "Active" ? "is-selected" : ""}`}
                  onClick={() => setStatusFilter("Active")}
                >
                  Active ({stats.active})
                </button>
                <button
                  type="button"
                  className={`is-red ${statusFilter === "Inactive" ? "is-selected" : ""}`}
                  onClick={() => setStatusFilter("Inactive")}
                >
                  Inactive ({stats.inactive})
                </button>
              </div>
            </div>
            <ContactHubArt />
          </article>
        </div>
      </div>

      {/* Vendors Directory Panel */}
      <section className="panel inventory-panel vendors-table-panel">
        <div className="toolbar">
          <label className="search-box">
            <Search size={16} />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search company, Vendor ID, contact, email, phone or GST..."
            />
          </label>
          <label className="select-box">
            <SlidersHorizontal size={15} />
            <select
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(e.target.value as "All statuses" | VendorStatus)
              }
            >
              <option value="All statuses">All statuses</option>
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
          </label>
          <span>
            {filteredVendors.length} of {vendors.length} vendors
          </span>
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Vendor / Company</th>
                <th>Contact Person</th>
                <th>Phone &amp; Address</th>
                <th>GST &amp; Terms</th>
                <th>Associated Products</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredVendors.map((v) => (
                <tr key={v.vendorId}>
                  <td>
                    <div className="vendors-company-cell">
                      <span className="vendors-company-avatar" aria-hidden="true">
                        <Building2 size={16} />
                      </span>
                      <div>
                        <strong>{v.companyName}</strong>
                        <small className="vendors-id-badge">{v.vendorId}</small>
                      </div>
                    </div>
                  </td>
                  <td>
                    <div className="vendors-contact-cell">
                      <strong>{v.contactPerson}</strong>
                      <small>{v.email}</small>
                    </div>
                  </td>
                  <td>
                    <div className="vendors-contact-cell">
                      <span>{v.phone}</span>
                      <small className="vendors-address-truncate" title={v.address}>
                        {v.address}
                      </small>
                    </div>
                  </td>
                  <td>
                    <div className="vendors-contact-cell">
                      <code>{v.gstNumber}</code>
                      <small>{v.paymentTerms}</small>
                    </div>
                  </td>
                  <td>
                    <button
                      type="button"
                      className="vendors-link-chip"
                      onClick={() => openAssociateProducts(v)}
                    >
                      <Link2 size={13} />
                      <span>
                        {v.associatedProductSkus.length} SKU
                        {v.associatedProductSkus.length === 1 ? "" : "s"}
                      </span>
                    </button>
                  </td>
                  <td>
                    <button
                      type="button"
                      className={`vendors-status-pill ${
                        v.status === "Active" ? "is-active" : "is-inactive"
                      }`}
                      onClick={() => handleToggleStatus(v)}
                      title="Click to toggle supplier status"
                    >
                      <i />
                      {v.status}
                    </button>
                  </td>
                  <td>
                    <div className="vendors-row-actions">
                      <button
                        type="button"
                        className="row-action"
                        onClick={() => setSelectedVendor(v)}
                      >
                        View
                      </button>
                      <button
                        type="button"
                        className="row-action vendors-edit-btn"
                        onClick={() => openEditVendorForm(v)}
                      >
                        <Edit3 size={13} /> Edit
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {filteredVendors.length === 0 && (
            <div className="empty-state">
              <h3>No matching vendors</h3>
              <p>Try clearing your search or register a new supplier using Add Vendor.</p>
              <button
                type="button"
                className="btn-secondary"
                onClick={() => {
                  setQuery("");
                  setStatusFilter("All statuses");
                }}
              >
                Reset filters
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Dedicated Add Vendor / Edit Vendor Registration Modal */}
      {formOpen && (
        <div className="vendors-modal-backdrop" role="dialog" aria-modal="true" aria-label={formMode === "create" ? "Add Vendor Registration" : "Edit Vendor Details"}>
          <div className="vendors-modal-card">
            <div className="vendors-modal-header">
              <div>
                <span className="vendors-eyebrow">
                  {formMode === "create" ? "NEW SUPPLIER REGISTRATION" : "UPDATE SUPPLIER RECORD"}
                </span>
                <h3>
                  {formMode === "create" ? "Add Vendor" : `Edit ${formState.companyName}`}
                </h3>
              </div>
              <button
                type="button"
                className="vendors-modal-close"
                onClick={closeForm}
                aria-label="Close registration form"
              >
                <X size={18} />
              </button>
            </div>

            <form className="vendors-form" onSubmit={handleSaveVendor} noValidate>
              <div className="vendors-form-grid">
                <label className="vendors-field">
                  <span>Vendor / Company Name *</span>
                  <div className="vendors-input-wrap">
                    <Building2 size={15} />
                    <input
                      type="text"
                      value={formState.companyName}
                      onChange={(e) => {
                        setFormState({ ...formState, companyName: e.target.value });
                        setFieldErrors({ ...fieldErrors, companyName: "" });
                      }}
                      placeholder="e.g. Bharat Industrial Adhesives Pvt. Ltd."
                      required
                    />
                  </div>
                  {fieldErrors.companyName && (
                    <small className="vendors-field-error">{fieldErrors.companyName}</small>
                  )}
                </label>

                <label className="vendors-field">
                  <span>Vendor ID (Auto-Generated)</span>
                  <div className="vendors-input-wrap is-readonly">
                    <Hash size={15} />
                    <input
                      type="text"
                      value={formState.vendorId ?? ""}
                      readOnly
                      aria-readonly="true"
                    />
                  </div>
                </label>

                <label className="vendors-field">
                  <span>Contact Person Name *</span>
                  <div className="vendors-input-wrap">
                    <UserCheck size={15} />
                    <input
                      type="text"
                      value={formState.contactPerson}
                      onChange={(e) => {
                        setFormState({ ...formState, contactPerson: e.target.value });
                        setFieldErrors({ ...fieldErrors, contactPerson: "" });
                      }}
                      placeholder="e.g. Suresh Sharma"
                      required
                    />
                  </div>
                  {fieldErrors.contactPerson && (
                    <small className="vendors-field-error">{fieldErrors.contactPerson}</small>
                  )}
                </label>

                <label className="vendors-field">
                  <span>Phone Number *</span>
                  <div className="vendors-input-wrap">
                    <Phone size={15} />
                    <input
                      type="tel"
                      value={formState.phone}
                      onChange={(e) => {
                        setFormState({ ...formState, phone: e.target.value });
                        setFieldErrors({ ...fieldErrors, phone: "" });
                      }}
                      placeholder="e.g. +91 98200 12345"
                      required
                    />
                  </div>
                  {fieldErrors.phone && (
                    <small className="vendors-field-error">{fieldErrors.phone}</small>
                  )}
                </label>

                <label className="vendors-field">
                  <span>Email Address *</span>
                  <div className="vendors-input-wrap">
                    <Mail size={15} />
                    <input
                      type="email"
                      value={formState.email}
                      onChange={(e) => {
                        setFormState({ ...formState, email: e.target.value });
                        setFieldErrors({ ...fieldErrors, email: "" });
                      }}
                      placeholder="e.g. sales@supplier.in"
                      required
                    />
                  </div>
                  {fieldErrors.email && (
                    <small className="vendors-field-error">{fieldErrors.email}</small>
                  )}
                </label>

                <label className="vendors-field">
                  <span>GST Number *</span>
                  <div className="vendors-input-wrap">
                    <FileText size={15} />
                    <input
                      type="text"
                      value={formState.gstNumber}
                      onChange={(e) => {
                        setFormState({
                          ...formState,
                          gstNumber: e.target.value.toUpperCase(),
                        });
                        setFieldErrors({ ...fieldErrors, gstNumber: "" });
                      }}
                      placeholder="e.g. 27AAACA8421K1Z5"
                      maxLength={15}
                      required
                    />
                  </div>
                  {fieldErrors.gstNumber && (
                    <small className="vendors-field-error">{fieldErrors.gstNumber}</small>
                  )}
                </label>

                <label className="vendors-field">
                  <span>Payment Terms *</span>
                  <select
                    value={formState.paymentTerms}
                    onChange={(e) =>
                      setFormState({ ...formState, paymentTerms: e.target.value })
                    }
                  >
                    {PAYMENT_TERMS_OPTIONS.map((term) => (
                      <option key={term} value={term}>
                        {term}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="vendors-field">
                  <span>Vendor Status</span>
                  <select
                    value={formState.status}
                    onChange={(e) =>
                      setFormState({
                        ...formState,
                        status: e.target.value as VendorStatus,
                      })
                    }
                  >
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                  </select>
                </label>

                <label className="vendors-field vendors-field--full">
                  <span>Company Address *</span>
                  <div className="vendors-input-wrap">
                    <MapPin size={15} />
                    <input
                      type="text"
                      value={formState.address}
                      onChange={(e) => {
                        setFormState({ ...formState, address: e.target.value });
                        setFieldErrors({ ...fieldErrors, address: "" });
                      }}
                      placeholder="Full industrial plot, city, state & PIN code"
                      required
                    />
                  </div>
                  {fieldErrors.address && (
                    <small className="vendors-field-error">{fieldErrors.address}</small>
                  )}
                </label>

                <label className="vendors-field vendors-field--full">
                  <span>Additional Notes</span>
                  <textarea
                    rows={3}
                    value={formState.notes}
                    onChange={(e) =>
                      setFormState({ ...formState, notes: e.target.value })
                    }
                    placeholder="Material specializations, lead times, dispatch notes or compliance remarks..."
                  />
                </label>
              </div>

              <div className="vendors-form-footer">
                <button
                  type="button"
                  className="btn-secondary vendors-cancel-btn"
                  onClick={closeForm}
                  disabled={saving}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-primary vendors-save-btn"
                  disabled={saving}
                >
                  <CheckCircle2 size={16} /> {saving ? "Saving..." : "Save Vendor"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View Vendor Profile & Contact Details Modal */}
      {selectedVendor && (
        <div className="vendors-modal-backdrop" role="dialog" aria-modal="true" aria-label="Vendor Details">
          <div className="vendors-modal-card vendors-modal-card--detail">
            <div className="vendors-modal-header">
              <div>
                <span className="vendors-eyebrow">{selectedVendor.vendorId}</span>
                <h3>{selectedVendor.companyName}</h3>
              </div>
              <button
                type="button"
                className="vendors-modal-close"
                onClick={() => setSelectedVendor(null)}
                aria-label="Close vendor details"
              >
                <X size={18} />
              </button>
            </div>

            <div className="vendors-detail-body">
              <div className="vendors-detail-grid">
                <div>
                  <small>CONTACT PERSON</small>
                  <strong>{selectedVendor.contactPerson}</strong>
                </div>
                <div>
                  <small>VENDOR STATUS</small>
                  <strong>{selectedVendor.status}</strong>
                </div>
                <div>
                  <small>PHONE NUMBER</small>
                  <strong>{selectedVendor.phone}</strong>
                </div>
                <div>
                  <small>EMAIL ADDRESS</small>
                  <strong>{selectedVendor.email}</strong>
                </div>
                <div>
                  <small>GST NUMBER</small>
                  <strong>{selectedVendor.gstNumber}</strong>
                </div>
                <div>
                  <small>PAYMENT TERMS</small>
                  <strong>{selectedVendor.paymentTerms}</strong>
                </div>
                <div className="is-full">
                  <small>COMPANY ADDRESS</small>
                  <strong>{selectedVendor.address}</strong>
                </div>
                <div className="is-full">
                  <small>ADDITIONAL NOTES</small>
                  <p>{selectedVendor.notes || "No additional notes recorded."}</p>
                </div>
              </div>

              <div className="vendors-form-footer">
                <button
                  type="button"
                  className="btn-secondary vendors-cancel-btn"
                  onClick={() => {
                    const target = selectedVendor;
                    setSelectedVendor(null);
                    openAssociateProducts(target);
                  }}
                >
                  <Link2 size={15} /> Associate Products ({selectedVendor.associatedProductSkus.length})
                </button>
                <button
                  type="button"
                  className="btn-primary vendors-save-btn"
                  onClick={() => openEditVendorForm(selectedVendor)}
                >
                  <Edit3 size={15} /> Edit Contact Details
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Associate Existing Products for Purchasing Modal (does not create/modify products) */}
      {associatingVendor && (
        <div
          className="vendors-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Associate Products with Vendor"
        >
          <div className="vendors-modal-card vendors-modal-card--detail">
            <div className="vendors-modal-header">
              <div>
                <span className="vendors-eyebrow">
                  {associatingVendor.vendorId} · PRODUCT PURCHASING LINK
                </span>
                <h3>Associate Products — {associatingVendor.companyName}</h3>
              </div>
              <button
                type="button"
                className="vendors-modal-close"
                onClick={() => setAssociatingVendor(null)}
                aria-label="Close associate products modal"
              >
                <X size={18} />
              </button>
            </div>

            <div className="vendors-assoc-body">
              <label className="search-box vendors-assoc-search">
                <Search size={15} />
                <input
                  value={skuSearch}
                  onChange={(e) => setSkuSearch(e.target.value)}
                  placeholder="Filter catalog SKUs to associate for purchasing..."
                />
              </label>

              <div className="vendors-assoc-list">
                {matchingCatalogProducts.map((p) => {
                  const checked = draftSkus.includes(p.sku);
                  return (
                    <label
                      key={p.sku}
                      className={`vendors-assoc-item ${checked ? "is-checked" : ""}`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() =>
                          setDraftSkus((prev) =>
                            checked ? prev.filter((s) => s !== p.sku) : [...prev, p.sku]
                          )
                        }
                      />
                      <div>
                        <strong>{p.name}</strong>
                        <small>
                          {p.sku} · {p.category} · Purchase Cost ₹{p.purchasePrice}
                        </small>
                      </div>
                    </label>
                  );
                })}
              </div>

              <div className="vendors-form-footer">
                <button
                  type="button"
                  className="btn-secondary vendors-cancel-btn"
                  onClick={() => setAssociatingVendor(null)}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className="btn-primary vendors-save-btn"
                  onClick={handleSaveAssociations}
                >
                  <CheckCircle2 size={15} /> Save Links ({draftSkus.length})
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default VendorsManagement;
