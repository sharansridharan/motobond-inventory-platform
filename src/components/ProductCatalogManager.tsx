import { useMemo, useState } from "react";
import {
  Boxes,
  CheckCircle2,
  Edit3,
  Eye,
  Layers,
  Package,
  Plus,
  Ruler,
  Search,
  SlidersHorizontal,
  Tag,
  Thermometer,
  Trash2,
  X,
} from "lucide-react";
import {
  CATEGORY_LIST,
  type TapeCategory,
  type TapeProduct,
} from "../data/inventoryDb";
import { tapeImages, type TapeImageKey } from "../data/tapeImages";

interface ProductCatalogManagerProps {
  products: TapeProduct[];
  onAddProduct: (product: TapeProduct) => void;
  onUpdateProduct: (product: TapeProduct) => void;
  onDeleteProduct: (sku: string) => void;
  notify: (message: string) => void;
}

const DEFAULT_IMAGE_FOR_CAT: Record<TapeCategory, TapeImageKey> = {
  "Double-Sided Tapes": "ds-pet",
  "Masking Tapes": "mask-crepe",
  "Foam Tapes": "foam-acrylic",
  "Specialty Tapes": "spec-alufoil",
};

const APPLICATION_SHOWCASE_CARDS = [
  {
    title: "Automotive Emblem & Trim",
    category: "Double-Sided Tapes" as TapeCategory,
    image: "ds-pet" as TapeImageKey,
    spec: "PET / High-Bond Acrylic",
  },
  {
    title: "Paint-Shop Bake Masking",
    category: "Masking Tapes" as TapeCategory,
    image: "mask-hightemp" as TapeImageKey,
    spec: "Up to 180 °C Clean Peel",
  },
  {
    title: "Structural NVH & Sealing",
    category: "Foam Tapes" as TapeCategory,
    image: "foam-acrylic" as TapeImageKey,
    spec: "Closed-Cell Cushion",
  },
  {
    title: "Thermal & EMI Shielding",
    category: "Specialty Tapes" as TapeCategory,
    image: "spec-alufoil" as TapeImageKey,
    spec: "Foil, Kapton & Harness",
  },
];

export function ProductCatalogManager({
  products,
  onAddProduct,
  onUpdateProduct,
  onDeleteProduct,
  notify,
}: ProductCatalogManagerProps) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All categories");
  const [statusFilter, setStatusFilter] = useState("All statuses");
  const [viewMode, setViewMode] = useState<"cards" | "table">("cards");
  const [page, setPage] = useState(1);

  const [selected, setSelected] = useState<TapeProduct | null>(null);
  const [formModalOpen, setFormModalOpen] = useState(false);
  const [formMode, setFormMode] = useState<"create" | "edit">("create");
  const [deleteTarget, setDeleteTarget] = useState<TapeProduct | null>(null);

  // Form Fields
  const [fName, setFName] = useState("");
  const [fSku, setFSku] = useState("");
  const [fCat, setFCat] = useState<TapeCategory>("Double-Sided Tapes");
  const [fType, setFType] = useState("PET Double-Sided Tape");
  const [fBrand, setFBrand] = useState("Motobond OEM");
  const [fWidth, setFWidth] = useState("19 mm");
  const [fThick, setFThick] = useState("0.20 mm");
  const [fLength, setFLength] = useState("50 m");
  const [fBuy, setFBuy] = useState("240");
  const [fSell, setFSell] = useState("335");
  const [fMin, setFMin] = useState("8");
  const [fAdhesive, setFAdhesive] = useState("High-Performance Industrial Acrylic");
  const [fLiner, setFLiner] = useState("Siliconized Release Liner");
  const [fTemp, setFTemp] = useState("-40°C to +150°C");
  const [fApp, setFApp] = useState(
    "Tier-1 & Tier-2 automotive industrial assembly specification."
  );

  const pageSize = 16;

  const categoryCounts = useMemo(() => {
    const counts: Record<TapeCategory, number> = {
      "Double-Sided Tapes": 0,
      "Masking Tapes": 0,
      "Foam Tapes": 0,
      "Specialty Tapes": 0,
    };
    for (const p of products) {
      counts[p.category] = (counts[p.category] ?? 0) + 1;
    }
    return counts;
  }, [products]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products.filter((p) => {
      const matchQuery =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.tapeType.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.adhesiveSystem.toLowerCase().includes(q);
      const matchCat = category === "All categories" || p.category === category;
      const matchStatus = statusFilter === "All statuses" || p.status === statusFilter;
      return matchQuery && matchCat && matchStatus;
    });
  }, [products, query, category, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paged = filtered.slice((safePage - 1) * pageSize, safePage * pageSize);

  const openCreateModal = () => {
    setFormMode("create");
    setFName("");
    setFSku("");
    setFCat("Double-Sided Tapes");
    setFType("PET Double-Sided Tape");
    setFBrand("Motobond OEM");
    setFWidth("19 mm");
    setFThick("0.20 mm");
    setFLength("50 m");
    setFBuy("240");
    setFSell("335");
    setFMin("8");
    setFAdhesive("High-Performance Industrial Acrylic");
    setFLiner("Siliconized Release Liner");
    setFTemp("-40°C to +150°C");
    setFApp("Tier-1 & Tier-2 automotive industrial assembly specification.");
    setFormModalOpen(true);
  };

  const openEditModal = (product: TapeProduct) => {
    setFormMode("edit");
    setFName(product.name);
    setFSku(product.sku);
    setFCat(product.category);
    setFType(product.tapeType);
    setFBrand(product.brand);
    setFWidth(product.width);
    setFThick(product.thickness);
    setFLength(product.standardLength);
    setFBuy(String(product.purchasePrice));
    setFSell(String(product.sellingPrice));
    setFMin(String(product.minimumStockLevel));
    setFAdhesive(product.adhesiveSystem);
    setFLiner(product.linerType);
    setFTemp(product.tempResistance);
    setFApp(product.application);
    setSelected(null);
    setFormModalOpen(true);
  };

  const handleSaveForm = (e: React.FormEvent) => {
    e.preventDefault();
    const skuClean = fSku.trim().toUpperCase();
    const rollLen = Number.parseFloat(fLength) || 50;
    const minRolls = Math.max(1, Number.parseInt(fMin, 10) || 8);
    const buy = Math.max(10, Number.parseInt(fBuy, 10) || 200);
    const sell = Math.max(buy, Number.parseInt(fSell, 10) || 300);

    if (formMode === "create") {
      if (products.some((p) => p.sku.toUpperCase() === skuClean)) {
        notify(`SKU ${skuClean} already exists in the database.`);
        return;
      }
      const rolls = minRolls + 12;
      const metres = Math.round(rolls * rollLen);
      onAddProduct({
        id: `MB-${products.length + 1}`,
        name: fName.trim(),
        sku: skuClean,
        category: fCat,
        tapeType: fType.trim(),
        width: fWidth.trim(),
        thickness: fThick.trim(),
        brand: fBrand.trim(),
        standardLength: fLength.trim(),
        purchasePrice: buy,
        sellingPrice: sell,
        minimumStockLevel: minRolls,
        rolls,
        metres,
        unitValue: Math.round(sell / rollLen),
        minimumMetres: Math.round(minRolls * rollLen),
        status: "Healthy",
        imageKey: DEFAULT_IMAGE_FOR_CAT[fCat],
        application: fApp.trim(),
        adhesiveSystem: fAdhesive.trim(),
        tempResistance: fTemp.trim(),
        linerType: fLiner.trim(),
      });
      setFormModalOpen(false);
      notify(`Product ${skuClean} added to live inventory database.`);
      return;
    }

    const existing = products.find((p) => p.sku === skuClean);
    if (!existing) return;
    const minimumMetres = Math.round(minRolls * rollLen);
    const status =
      existing.metres <= Math.round(minimumMetres * 0.65)
        ? "Critical"
        : existing.metres < minimumMetres
          ? "Low"
          : "Healthy";

    onUpdateProduct({
      ...existing,
      name: fName.trim(),
      category: fCat,
      tapeType: fType.trim(),
      width: fWidth.trim(),
      thickness: fThick.trim(),
      brand: fBrand.trim(),
      standardLength: fLength.trim(),
      purchasePrice: buy,
      sellingPrice: sell,
      minimumStockLevel: minRolls,
      minimumMetres,
      unitValue: Math.round(sell / rollLen),
      status,
      application: fApp.trim(),
      adhesiveSystem: fAdhesive.trim(),
      tempResistance: fTemp.trim(),
      linerType: fLiner.trim(),
    });
    setFormModalOpen(false);
    notify(`Updated specifications for ${skuClean}.`);
  };

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    const removedSku = deleteTarget.sku;
    const removedName = deleteTarget.name;
    onDeleteProduct(removedSku);
    setDeleteTarget(null);
    if (selected?.sku === removedSku) {
      setSelected(null);
    }
    notify(`Removed ${removedName} (${removedSku}) from product catalogue.`);
  };

  return (
    <div className="pm-stage">
      {/* Background Architecture with Subtle Orange-Grey Gradients */}
      <div className="pm-bg" aria-hidden="true">
        <div className="pm-bg-grid" />
        <div className="pm-bg-hatch" />
        <div className="pm-bg-glow pm-bg-glow--orange" />
        <div className="pm-bg-glow pm-bg-glow--charcoal" />

        {/* Subtle 3D Tape Roll Illustrations around the Page Heading */}
        <svg className="pm-float-spool pm-float-spool--tr" viewBox="0 0 180 180" fill="none">
          <defs>
            <radialGradient id="pmRollOrange" cx="35%" cy="30%" r="70%">
              <stop offset="0%" stopColor="#ff7446" />
              <stop offset="55%" stopColor="#fd3706" />
              <stop offset="100%" stopColor="#b92300" />
            </radialGradient>
          </defs>
          <circle cx="90" cy="86" r="56" fill="url(#pmRollOrange)" />
          <circle cx="90" cy="86" r="44" stroke="#ffd8ca" strokeOpacity="0.35" strokeWidth="1.2" />
          <circle cx="90" cy="86" r="24" fill="#d9b78a" />
          <circle cx="90" cy="86" r="15" fill="#faf9f7" stroke="#875f35" strokeWidth="1.5" />
        </svg>
      </div>

      {/* Hero Header + 4-Category Real Product Photography Showcase */}
      <header className="pm-hero-section">
        <div className="pm-hero-top">
          <div className="pm-hero-copy">
            <span className="pm-eyebrow">
              <Package size={12} /> INDUSTRIAL ADHESIVE SPECIFICATION CATALOGUE
            </span>
            <h2>Product Management</h2>
            <p>
              Manage all {products.length} industrial tape specifications, roll dimensions, adhesive
              systems, pricing and stock thresholds.
            </p>
          </div>

          <div className="pm-hero-actions">
            <div className="pm-view-toggle" role="group" aria-label="Product view layout">
              <button
                type="button"
                className={viewMode === "cards" ? "active" : ""}
                onClick={() => setViewMode("cards")}
              >
                Catalogue Cards
              </button>
              <button
                type="button"
                className={viewMode === "table" ? "active" : ""}
                onClick={() => setViewMode("table")}
              >
                Spec Table
              </button>
            </div>
            <button type="button" className="pm-add-btn" onClick={openCreateModal}>
              <Plus size={17} /> Add Product
            </button>
          </div>
        </div>

        {/* Interactive Application & Division Studio Ribbon */}
        <div className="pm-division-strip" aria-label="Industrial tape divisions showcase">
          {APPLICATION_SHOWCASE_CARDS.map((card) => (
            <button
              key={card.category}
              type="button"
              className={`pm-division-card ${category === card.category ? "is-active" : ""}`}
              onClick={() => {
                setCategory(category === card.category ? "All categories" : card.category);
                setPage(1);
              }}
            >
              <img src={tapeImages[card.image]} alt={card.title} />
              <div className="pm-division-copy">
                <small>{card.spec}</small>
                <strong>{card.category}</strong>
                <span>{categoryCounts[card.category] ?? 0} SKUs</span>
              </div>
            </button>
          ))}
        </div>
      </header>

      {/* Prominent Search & Category Filter Console */}
      <section className="panel pm-controls-panel">
        <div className="pm-cat-pills" role="tablist" aria-label="Filter by tape category">
          <button
            type="button"
            className={category === "All categories" ? "is-active" : ""}
            onClick={() => {
              setCategory("All categories");
              setPage(1);
            }}
          >
            All Categories ({products.length})
          </button>
          {CATEGORY_LIST.map((c) => (
            <button
              key={c.category}
              type="button"
              className={category === c.category ? "is-active" : ""}
              onClick={() => {
                setCategory(c.category);
                setPage(1);
              }}
            >
              {c.category} ({categoryCounts[c.category] ?? 0})
            </button>
          ))}
        </div>

        <div className="toolbar pm-search-toolbar">
          <label className="search-box pm-search-box">
            <Search size={17} />
            <input
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(1);
              }}
              placeholder="Search products, SKU, brand, adhesive or tape type..."
            />
          </label>
          <label className="select-box">
            <SlidersHorizontal size={15} />
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
            >
              <option>All statuses</option>
              <option>Healthy</option>
              <option>Low</option>
              <option>Critical</option>
            </select>
          </label>
          <span className="pm-result-count">
            {filtered.length} of {products.length} products
          </span>
        </div>
      </section>

      {/* Product Visual Catalogue Grid or Table */}
      {paged.length === 0 ? (
        <section className="panel pm-empty-panel">
          <Boxes size={34} />
          <h3>No matching industrial tapes</h3>
          <p>Try adjusting your search query, category filter, or stock status filter.</p>
          <button
            type="button"
            className="btn-secondary"
            onClick={() => {
              setQuery("");
              setCategory("All categories");
              setStatusFilter("All statuses");
              setPage(1);
            }}
          >
            Clear all filters
          </button>
        </section>
      ) : viewMode === "cards" ? (
        <section className="pm-cards-section" aria-label="Industrial product catalogue">
          <div className="pm-product-grid">
            {paged.map((p) => (
              <article key={p.sku} className="pm-product-card">
                <div
                  className="pm-card-media"
                  onClick={() => setSelected(p)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") setSelected(p);
                  }}
                >
                  <img src={tapeImages[p.imageKey]} alt={p.name} />
                  <span className={`pm-card-status is-${p.status.toLowerCase()}`}>
                    <i />
                    {p.status}
                  </span>
                  <span className="pm-card-sku-pill">{p.sku}</span>
                </div>

                <div className="pm-card-body">
                  <div className="pm-card-meta-row">
                    <span className="pm-card-category">{p.category}</span>
                    <small>{p.brand}</small>
                  </div>

                  <h3
                    className="pm-card-title"
                    onClick={() => setSelected(p)}
                  >
                    {p.name}
                  </h3>

                  <div className="pm-spec-badges">
                    <span>
                      <Ruler size={12} /> {p.width} × {p.thickness}
                    </span>
                    <span>
                      <Layers size={12} /> {p.standardLength}
                    </span>
                  </div>

                  <div className="pm-card-pricing">
                    <div>
                      <small>Tape Type</small>
                      <strong>{p.tapeType}</strong>
                    </div>
                    <small className="pm-stock-note">
                      {p.rolls} rolls ({p.metres.toLocaleString()} m)
                    </small>
                  </div>

                  <div className="pm-card-actions">
                    <button
                      type="button"
                      className="pm-action-btn is-view"
                      onClick={() => setSelected(p)}
                    >
                      <Eye size={14} /> View
                    </button>
                    <button
                      type="button"
                      className="pm-action-btn is-edit"
                      onClick={() => openEditModal(p)}
                    >
                      <Edit3 size={14} /> Edit
                    </button>
                    <button
                      type="button"
                      className="pm-action-btn is-delete"
                      onClick={() => setDeleteTarget(p)}
                      aria-label={`Delete ${p.name}`}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>

          <div className="pagination pm-pagination">
            <span>
              Showing {(safePage - 1) * pageSize + 1}–
              {Math.min(safePage * pageSize, filtered.length)} of {filtered.length} products
            </span>
            <div>
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                ‹
              </button>
              <button type="button" className="current">
                {safePage}
              </button>
              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              >
                ›
              </button>
            </div>
          </div>
        </section>
      ) : (
        <section className="panel inventory-panel pm-table-panel">
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Category</th>
                  <th>Dimensions</th>
                  <th>Roll Length</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {paged.map((p) => (
                  <tr key={p.sku}>
                    <td>
                      <div className="table-product-cell">
                        <img className="table-thumb" src={tapeImages[p.imageKey]} alt={p.name} />
                        <div>
                          <strong>{p.name}</strong>
                          <small className="cell-sub">
                            {p.sku} · {p.brand}
                          </small>
                        </div>
                      </div>
                    </td>
                    <td>
                      <strong>{p.category}</strong>
                      <small className="cell-sub">{p.tapeType}</small>
                    </td>
                    <td>
                      {p.width} × {p.thickness}
                    </td>
                    <td>{p.standardLength}</td>
                    <td>
                      <span className={`status status--${p.status.toLowerCase()}`}>
                        <i />
                        {p.status}
                      </span>
                    </td>
                    <td>
                      <div className="pm-table-actions">
                        <button
                          type="button"
                          className="row-action"
                          onClick={() => setSelected(p)}
                        >
                          <Eye size={13} /> View
                        </button>
                        <button
                          type="button"
                          className="row-action pm-table-edit"
                          onClick={() => openEditModal(p)}
                        >
                          <Edit3 size={13} /> Edit
                        </button>
                        <button
                          type="button"
                          className="row-action pm-table-del"
                          onClick={() => setDeleteTarget(p)}
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="pagination pm-pagination">
              <span>
                Showing {(safePage - 1) * pageSize + 1}–
                {Math.min(safePage * pageSize, filtered.length)} of {filtered.length} products
              </span>
              <div>
                <button
                  type="button"
                  disabled={safePage <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  ‹
                </button>
                <button type="button" className="current">
                  {safePage}
                </button>
                <button
                  type="button"
                  disabled={safePage >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                >
                  ›
                </button>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Interactive Detailed Product View Modal */}
      {selected && (
        <div
          className="pm-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={`Product specifications for ${selected.name}`}
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelected(null);
          }}
        >
          <div className="pm-modal-card pm-modal-card--detail">
            <button
              type="button"
              className="pm-modal-close"
              onClick={() => setSelected(null)}
              aria-label="Close product details"
            >
              <X size={18} />
            </button>

            <div className="pm-detail-hero">
              <div className="pm-detail-photo">
                <img src={tapeImages[selected.imageKey]} alt={selected.name} />
                <span className={`pm-card-status is-${selected.status.toLowerCase()}`}>
                  <i />
                  {selected.status}
                </span>
              </div>

              <div className="pm-detail-intro">
                <span className="pm-eyebrow">
                  {selected.category} · {selected.sku}
                </span>
                <h3>{selected.name}</h3>
                <p>{selected.application}</p>
                <div className="pm-detail-quick-pills">
                  <span>
                    <Tag size={13} /> {selected.brand}
                  </span>
                  <span>
                    <Thermometer size={13} /> {selected.tempResistance}
                  </span>
                </div>
              </div>
            </div>

            <div className="pm-detail-spec-grid">
              <div className="pm-spec-tile">
                <small>TAPE TYPE &amp; MANUFACTURER</small>
                <strong>
                  {selected.tapeType} · {selected.brand}
                </strong>
              </div>
              <div className="pm-spec-tile">
                <small>DIMENSIONS &amp; ROLL LENGTH</small>
                <strong>
                  {selected.width} × {selected.thickness} ({selected.standardLength})
                </strong>
              </div>
              <div className="pm-spec-tile">
                <small>ADHESIVE SYSTEM &amp; LINER</small>
                <strong>
                  {selected.adhesiveSystem} · {selected.linerType}
                </strong>
              </div>
              <div className="pm-spec-tile">
                <small>TEMPERATURE RESISTANCE</small>
                <strong>{selected.tempResistance}</strong>
              </div>
              <div className="pm-spec-tile is-accent" style={{ gridColumn: "1 / -1" }}>
                <small>CURRENT STOCK / MINIMUM LEVEL</small>
                <strong>
                  {selected.rolls} rolls ({selected.metres.toLocaleString()} m) / Min{" "}
                  {selected.minimumStockLevel} rolls
                </strong>
              </div>
            </div>

            <div className="pm-modal-footer">
              <button
                type="button"
                className="pm-btn-danger"
                onClick={() => setDeleteTarget(selected)}
              >
                <Trash2 size={15} /> Delete
              </button>
              <div className="pm-footer-right">
                <button
                  type="button"
                  className="pm-btn-secondary"
                  onClick={() => setSelected(null)}
                >
                  Close
                </button>
                <button
                  type="button"
                  className="pm-add-btn"
                  onClick={() => openEditModal(selected)}
                >
                  <Edit3 size={15} /> Edit Product
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Organised Add Product / Edit Product Form Modal */}
      {formModalOpen && (
        <div
          className="pm-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={formMode === "create" ? "Add New Industrial Tape SKU" : "Edit Product"}
        >
          <div className="pm-modal-card pm-modal-card--form">
            <div className="pm-form-header">
              <div>
                <span className="pm-eyebrow">
                  {formMode === "create"
                    ? "NEW CATALOGUE SPECIFICATION"
                    : `EDITING ${fSku}`}
                </span>
                <h3>
                  {formMode === "create"
                    ? "Add New Industrial Tape SKU"
                    : "Edit Product Specifications"}
                </h3>
              </div>
              <button
                type="button"
                className="pm-modal-close"
                onClick={() => setFormModalOpen(false)}
                aria-label="Close product form"
              >
                <X size={18} />
              </button>
            </div>

            <form className="pm-form-body" onSubmit={handleSaveForm}>
              <div className="pm-form-section">
                <h4>1. Product Identity &amp; Classification</h4>
                <div className="pm-form-grid">
                  <label className="is-full">
                    <span>Product Name *</span>
                    <input
                      required
                      value={fName}
                      onChange={(e) => setFName(e.target.value)}
                      placeholder="e.g. Motobond DS-190 Emblem Mounting PET Tape 19mm"
                    />
                  </label>
                  <label>
                    <span>Unique SKU *</span>
                    <input
                      required
                      value={fSku}
                      readOnly={formMode === "edit"}
                      className={formMode === "edit" ? "is-readonly" : ""}
                      onChange={(e) => setFSku(e.target.value)}
                      placeholder="e.g. MB-DS-190"
                    />
                  </label>
                  <label>
                    <span>Category *</span>
                    <select
                      value={fCat}
                      onChange={(e) => setFCat(e.target.value as TapeCategory)}
                    >
                      {CATEGORY_LIST.map((c) => (
                        <option key={c.category}>{c.category}</option>
                      ))}
                    </select>
                  </label>
                  <label>
                    <span>Tape Type *</span>
                    <input
                      required
                      value={fType}
                      onChange={(e) => setFType(e.target.value)}
                    />
                  </label>
                  <label>
                    <span>Brand / Manufacturer *</span>
                    <input
                      required
                      value={fBrand}
                      onChange={(e) => setFBrand(e.target.value)}
                    />
                  </label>
                </div>
              </div>

              <div className="pm-form-section">
                <h4>2. Dimensions &amp; Technical Specifications</h4>
                <div className="pm-form-grid pm-form-grid--3">
                  <label>
                    <span>Width *</span>
                    <input
                      required
                      value={fWidth}
                      onChange={(e) => setFWidth(e.target.value)}
                    />
                  </label>
                  <label>
                    <span>Thickness *</span>
                    <input
                      required
                      value={fThick}
                      onChange={(e) => setFThick(e.target.value)}
                    />
                  </label>
                  <label>
                    <span>Roll Length *</span>
                    <input
                      required
                      value={fLength}
                      onChange={(e) => setFLength(e.target.value)}
                    />
                  </label>
                  <label>
                    <span>Adhesive System</span>
                    <input
                      value={fAdhesive}
                      onChange={(e) => setFAdhesive(e.target.value)}
                    />
                  </label>
                  <label>
                    <span>Liner Type</span>
                    <input
                      value={fLiner}
                      onChange={(e) => setFLiner(e.target.value)}
                    />
                  </label>
                  <label>
                    <span>Temp Rating</span>
                    <input
                      value={fTemp}
                      onChange={(e) => setFTemp(e.target.value)}
                    />
                  </label>
                </div>
              </div>

              <div className="pm-form-section">
                <h4>3. Pricing &amp; Stock Thresholds</h4>
                <div className="pm-form-grid pm-form-grid--3">
                  <label>
                    <span>Purchase Price (₹) *</span>
                    <input
                      required
                      type="number"
                      min="1"
                      value={fBuy}
                      onChange={(e) => setFBuy(e.target.value)}
                    />
                  </label>
                  <label>
                    <span>Selling Price (₹) *</span>
                    <input
                      required
                      type="number"
                      min="1"
                      value={fSell}
                      onChange={(e) => setFSell(e.target.value)}
                    />
                  </label>
                  <label>
                    <span>Min Stock (Rolls) *</span>
                    <input
                      required
                      type="number"
                      min="1"
                      value={fMin}
                      onChange={(e) => setFMin(e.target.value)}
                    />
                  </label>
                </div>
              </div>

              <div className="pm-modal-footer">
                <div />
                <div className="pm-footer-right">
                  <button
                    type="button"
                    className="pm-btn-secondary"
                    onClick={() => setFormModalOpen(false)}
                  >
                    Cancel
                  </button>
                  <button type="submit" className="pm-add-btn">
                    <CheckCircle2 size={16} />{" "}
                    {formMode === "create" ? "Save Product" : "Update Product"}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Confirm Delete Product Modal */}
      {deleteTarget && (
        <div
          className="pm-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Confirm delete product"
        >
          <div className="pm-modal-card pm-modal-card--confirm">
            <span className="pm-eyebrow">REMOVE CATALOGUE ITEM</span>
            <h3>Delete {deleteTarget.name}?</h3>
            <p>
              Are you sure you want to remove SKU <strong>{deleteTarget.sku}</strong> from the
              product catalogue?
            </p>
            <div className="pm-modal-footer">
              <div />
              <div className="pm-footer-right">
                <button
                  type="button"
                  className="pm-btn-secondary"
                  onClick={() => setDeleteTarget(null)}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className="pm-btn-danger"
                  onClick={handleConfirmDelete}
                >
                  <Trash2 size={15} /> Confirm Delete
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default ProductCatalogManager;
