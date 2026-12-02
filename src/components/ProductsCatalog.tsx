import { useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  LayoutGrid,
  MoveHorizontal,
  Search,
  SlidersHorizontal,
} from "lucide-react";
import {
  CATEGORY_LIST,
  CategoryMeta,
  TapeCategory,
  TapeProduct,
} from "../data/inventoryDb";
import { tapeImages } from "../data/tapeImages";

const CATEGORY_CARD_THEME: Record<TapeCategory, string> = {
  "Double-Sided Tapes": "product-card--ds",
  "Masking Tapes": "product-card--mask",
  "Foam Tapes": "product-card--foam",
  "Specialty Tapes": "product-card--spec",
};

export function ProductsOverviewSection({
  products,
  onSelectCategory,
}: {
  products: TapeProduct[];
  onSelectCategory: (category: TapeCategory) => void;
}) {
  const counts = useMemo(() => {
    const map: Record<TapeCategory, number> = {
      "Double-Sided Tapes": 0,
      "Masking Tapes": 0,
      "Foam Tapes": 0,
      "Specialty Tapes": 0,
    };
    for (const product of products) {
      map[product.category] = (map[product.category] ?? 0) + 1;
    }
    return map;
  }, [products]);

  return (
    <section className="product-section section" id="products">
      <div className="section-heading section-heading--portfolio">
        <div className="portfolio-headline-wrap">
          <h2 className="portfolio-main-heading">
            <span className="portfolio-heading-primary">Products</span>
            <span className="portfolio-heading-count">200+ Industrial Tapes</span>
          </h2>
          <p className="portfolio-caption">
            <span>Purpose-Built Solutions</span>
          </p>
        </div>
        <p className="portfolio-lead-copy">
          Tier-1 &amp; Tier-2 automotive-grade adhesive tapes engineered for emblem mounting,
          paint-shop masking, NVH sealing, and thermal or electrical assembly.
        </p>
      </div>
      <div className="product-grid">
        {CATEGORY_LIST.map((cat: CategoryMeta) => (
          <button
            type="button"
            className={`product-card product-card--category ${CATEGORY_CARD_THEME[cat.category]}`}
            key={cat.category}
            onClick={() => onSelectCategory(cat.category)}
          >
            <div className="product-card-top">
              <span className="category-index-badge">{cat.number}</span>
              <ArrowRight size={18} />
            </div>
            <div className="category-photo-frame">
              <img
                src={tapeImages[cat.heroImage]}
                alt={`${cat.category} industrial adhesive tape roll`}
              />
            </div>
            <h3>{cat.category}</h3>
            <p>{cat.description}</p>
            <div className="category-card-footer">
              <small>{counts[cat.category]} products</small>
              <span className="category-explore-cue">Explore range</span>
            </div>
          </button>
        ))}
      </div>
    </section>
  );
}

export function CategoryListingPage({
  category,
  products,
  onSelectCategory,
  onSelectProduct,
  onBackToOverview,
}: {
  category: TapeCategory;
  products: TapeProduct[];
  onSelectCategory: (category: TapeCategory) => void;
  onSelectProduct: (sku: string) => void;
  onBackToOverview: () => void;
}) {
  const [search, setSearch] = useState("");
  const [tapeType, setTapeType] = useState("All tape types");
  const [layoutMode, setLayoutMode] = useState<"rail" | "grid">("rail");
  const railRef = useRef<HTMLDivElement>(null);

  const meta = CATEGORY_LIST.find((c) => c.category === category) ?? CATEGORY_LIST[0];

  const categoryProducts = useMemo(
    () => products.filter((p) => p.category === category),
    [products, category],
  );

  const tapeTypes = useMemo(
    () => ["All tape types", ...Array.from(new Set(categoryProducts.map((p) => p.tapeType)))],
    [categoryProducts],
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return categoryProducts.filter((p) => {
      const matchesType = tapeType === "All tape types" || p.tapeType === tapeType;
      if (!matchesType) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.tapeType.toLowerCase().includes(q) ||
        p.width.toLowerCase().includes(q) ||
        p.application.toLowerCase().includes(q)
      );
    });
  }, [categoryProducts, search, tapeType]);

  const scrollRail = (direction: -1 | 1) => {
    const el = railRef.current;
    if (!el) return;
    const step = Math.max(320, Math.round(el.clientWidth * 0.78));
    el.scrollBy({ left: direction * step, behavior: "smooth" });
  };

  return (
    <section className="catalog-page">
      <div className="catalog-topbar">
        <button type="button" className="catalog-back-btn" onClick={onBackToOverview}>
          <ArrowLeft size={16} /> All Product Categories
        </button>
        <div className="catalog-breadcrumbs" aria-label="Breadcrumb">
          <button type="button" onClick={onBackToOverview}>
            Products
          </button>
          <span>/</span>
          <strong>
            {meta.number} · {meta.category}
          </strong>
        </div>
      </div>

      <div className="catalog-switcher" role="tablist" aria-label="Tape Categories">
        {CATEGORY_LIST.map((item) => {
          const count = products.filter((p) => p.category === item.category).length;
          const isActive = item.category === category;
          return (
            <button
              type="button"
              role="tab"
              aria-selected={isActive}
              key={item.category}
              className={`catalog-switch-tab ${isActive ? "active" : ""}`}
              onClick={() => {
                onSelectCategory(item.category);
                setTapeType("All tape types");
                setSearch("");
                if (railRef.current) railRef.current.scrollTo({ left: 0 });
              }}
            >
              <span>{item.number}</span>
              <strong>{item.category}</strong>
              <small>{count}</small>
            </button>
          );
        })}
      </div>

      <header className="catalog-hero">
        <div className="catalog-hero-copy">
          <span className="eyebrow">
            <span /> CATEGORY {meta.number} · {categoryProducts.length} ENGINEERED SKUS
          </span>
          <h1>{meta.category}</h1>
          <p>{meta.description}</p>
          <div className="catalog-highlights">
            {meta.highlights.map((h) => (
              <span key={h}>{h}</span>
            ))}
          </div>
        </div>
        <div className="catalog-hero-photo">
          <img src={tapeImages[meta.heroImage]} alt={meta.category} />
        </div>
      </header>

      <div className="catalog-controls">
        <label className="catalog-search">
          <Search size={16} />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={`Search ${category.toLowerCase()} by name, SKU, brand or width...`}
          />
        </label>
        <label className="catalog-filter">
          <SlidersHorizontal size={15} />
          <select value={tapeType} onChange={(e) => setTapeType(e.target.value)}>
            {tapeTypes.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </label>
        <div className="catalog-view-meta">
          <span className="catalog-count">
            {filtered.length} of {categoryProducts.length} products
          </span>
          <div className="catalog-layout-toggle" role="group" aria-label="Layout view">
            <button
              type="button"
              className={layoutMode === "rail" ? "active" : ""}
              onClick={() => setLayoutMode("rail")}
              title="Horizontal catalogue row"
            >
              <MoveHorizontal size={15} />
            </button>
            <button
              type="button"
              className={layoutMode === "grid" ? "active" : ""}
              onClick={() => setLayoutMode("grid")}
              title="Full catalogue grid"
            >
              <LayoutGrid size={15} />
            </button>
          </div>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="catalog-empty">
          <h3>No matching tape products</h3>
          <p>Try clearing your search query or switching the tape type filter.</p>
          <button
            type="button"
            className="button button--secondary"
            onClick={() => {
              setSearch("");
              setTapeType("All tape types");
            }}
          >
            Reset filters
          </button>
        </div>
      ) : layoutMode === "rail" ? (
        <div className="catalogue-rail-section">
          <div className="catalogue-rail-header">
            <p>
              Showing sequential catalogue <strong>01 – {String(filtered.length).padStart(2, "0")}</strong>.
              Scroll horizontally or use navigation arrows to browse every roll.
            </p>
            <div className="catalogue-rail-arrows">
              <button
                type="button"
                aria-label="Scroll products left"
                onClick={() => scrollRail(-1)}
              >
                <ChevronLeft size={18} />
              </button>
              <button
                type="button"
                aria-label="Scroll products right"
                onClick={() => scrollRail(1)}
              >
                <ChevronRight size={18} />
              </button>
            </div>
          </div>

          <div className="catalogue-rail" ref={railRef}>
            {filtered.map((product, index) => (
              <button
                type="button"
                key={product.sku}
                className="sku-card"
                onClick={() => onSelectProduct(product.sku)}
              >
                <div className="sku-card-num">
                  <span>{String(index + 1).padStart(2, "0")}</span>
                  <small>{product.width}</small>
                </div>
                <div className="sku-card-media">
                  <img
                    src={tapeImages[product.imageKey]}
                    alt={product.name}
                    loading="lazy"
                  />
                </div>
                <div className="sku-card-body">
                  <h4>{product.name}</h4>
                  <span className="sku-card-type">{product.tapeType}</span>
                  <div className="sku-card-foot">
                    <code>{product.sku}</code>
                    <ArrowRight size={14} />
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div className="catalogue-grid">
          {filtered.map((product, index) => (
            <button
              type="button"
              key={product.sku}
              className="sku-card sku-card--grid"
              onClick={() => onSelectProduct(product.sku)}
            >
              <div className="sku-card-num">
                <span>{String(index + 1).padStart(2, "0")}</span>
                <small>{product.width}</small>
              </div>
              <div className="sku-card-media">
                <img
                  src={tapeImages[product.imageKey]}
                  alt={product.name}
                  loading="lazy"
                />
              </div>
              <div className="sku-card-body">
                <h4>{product.name}</h4>
                <span className="sku-card-type">{product.tapeType}</span>
                <div className="sku-card-foot">
                  <code>{product.sku}</code>
                  <ArrowRight size={14} />
                </div>
              </div>
            </button>
          ))}
        </div>
      )}
    </section>
  );
}

export function ProductDetailsPage({
  product,
  allProducts,
  onBackToCategory,
  onBackToOverview,
  onSelectProduct,
  onRequestQuote,
}: {
  product: TapeProduct;
  allProducts: TapeProduct[];
  onBackToCategory: (category: TapeCategory) => void;
  onBackToOverview: () => void;
  onSelectProduct: (sku: string) => void;
  onRequestQuote: (product: TapeProduct) => void;
}) {
  const categoryMeta =
    CATEGORY_LIST.find((c) => c.category === product.category) ?? CATEGORY_LIST[0];

  const related = useMemo(() => {
    const sameCat = allProducts.filter(
      (p) => p.category === product.category && p.sku !== product.sku,
    );
    const sameType = sameCat.filter((p) => p.tapeType === product.tapeType);
    const others = sameCat.filter((p) => p.tapeType !== product.tapeType);
    return [...sameType.slice(0, 3), ...others.slice(0, 5)].slice(0, 7);
  }, [allProducts, product]);

  const specs: Array<[string, string]> = [
    ["Product SKU", product.sku],
    ["Main Category", product.category],
    ["Tape Type", product.tapeType],
    ["Brand / Manufacturer", product.brand],
    ["Standard Width", product.width],
    ["Total Thickness", product.thickness],
    ["Standard Roll Length", product.standardLength],
    ["Adhesive System", product.adhesiveSystem],
    ["Temperature Resistance", product.tempResistance],
    ["Release Liner", product.linerType],
    ["Purchase Price", `₹${product.purchasePrice.toLocaleString()} / roll`],
    ["Selling Price", `₹${product.sellingPrice.toLocaleString()} / roll`],
    [
      "Minimum Stock Level",
      `${product.minimumStockLevel} rolls (${product.minimumMetres.toLocaleString()} m)`,
    ],
    [
      "Live Inventory",
      `${product.rolls} rolls · ${product.metres.toLocaleString()} m available`,
    ],
  ];

  return (
    <section className="detail-page">
      <div className="catalog-topbar">
        <div className="detail-nav-actions">
          <button
            type="button"
            className="catalog-back-btn"
            onClick={() => onBackToCategory(product.category)}
          >
            <ArrowLeft size={16} /> Back to {product.category}
          </button>
          <button type="button" className="catalog-back-btn secondary" onClick={onBackToOverview}>
            All Categories
          </button>
        </div>
        <div className="catalog-breadcrumbs" aria-label="Breadcrumb">
          <button type="button" onClick={onBackToOverview}>
            Products
          </button>
          <span>/</span>
          <button type="button" onClick={() => onBackToCategory(product.category)}>
            {product.category}
          </button>
          <span>/</span>
          <strong>{product.sku}</strong>
        </div>
      </div>

      <div className="detail-main-grid">
        <div className="detail-media-column">
          <div className="detail-photo-stage">
            <div className="detail-photo-badges">
              <span>
                {categoryMeta.number} · {product.category}
              </span>
              <code>{product.sku}</code>
            </div>
            <img src={tapeImages[product.imageKey]} alt={product.name} />
          </div>
          <div className="detail-stock-strip">
            <div>
              <small>INVENTORY STATUS</small>
              <span className={`status status--${product.status.toLowerCase()}`}>
                <i />
                {product.status}
              </span>
            </div>
            <div>
              <small>AVAILABLE STOCK</small>
              <strong>
                {product.rolls} rolls · {product.metres.toLocaleString()} m
              </strong>
            </div>
            <div>
              <small>UNIT VALUE</small>
              <strong>₹{product.unitValue} / m</strong>
            </div>
          </div>
        </div>

        <div className="detail-info-column">
          <span className="eyebrow">
            <span /> {product.brand} · {product.tapeType}
          </span>
          <h1>{product.name}</h1>
          <p className="detail-application">{product.application}</p>

          <div className="detail-price-bar">
            <div>
              <small>STANDARD SELLING PRICE</small>
              <strong>
                ₹{product.sellingPrice.toLocaleString()} <span>/ {product.standardLength} roll</span>
              </strong>
            </div>
            <div>
              <small>PURCHASE COST</small>
              <b>₹{product.purchasePrice.toLocaleString()} / roll</b>
            </div>
            <div>
              <small>DIMENSIONS</small>
              <b>
                {product.width} × {product.thickness}
              </b>
            </div>
          </div>

          <div className="detail-specs-card">
            <div className="detail-specs-head">
              <h3>Technical & Inventory Specifications</h3>
              <span>LOT TRACEABLE · ISO 9001:2015</span>
            </div>
            <dl className="detail-specs-grid">
              {specs.map(([label, value]) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="detail-cta-row">
            <button
              type="button"
              className="button"
              onClick={() => onRequestQuote(product)}
            >
              Request OEM quote & sample <ArrowRight size={16} />
            </button>
            <button
              type="button"
              className="button button--secondary"
              onClick={() => onBackToCategory(product.category)}
            >
              Browse more {product.category.toLowerCase()}
            </button>
          </div>
        </div>
      </div>

      {related.length > 0 && (
        <div className="detail-related">
          <div className="catalogue-rail-header">
            <div>
              <span className="eyebrow">
                <span /> RELATED IN {product.category.toUpperCase()}
              </span>
              <h3>Comparable industrial grades</h3>
            </div>
            <button
              type="button"
              className="text-button"
              onClick={() => onBackToCategory(product.category)}
            >
              View all in category <ArrowRight size={15} />
            </button>
          </div>
          <div className="catalogue-rail">
            {related.map((item, idx) => (
              <button
                type="button"
                key={item.sku}
                className="sku-card"
                onClick={() => onSelectProduct(item.sku)}
              >
                <div className="sku-card-num">
                  <span>{String(idx + 1).padStart(2, "0")}</span>
                  <small>{item.width}</small>
                </div>
                <div className="sku-card-media">
                  <img src={tapeImages[item.imageKey]} alt={item.name} loading="lazy" />
                </div>
                <div className="sku-card-body">
                  <h4>{item.name}</h4>
                  <span className="sku-card-type">{item.tapeType}</span>
                  <div className="sku-card-foot">
                    <code>{item.sku}</code>
                    <ArrowRight size={14} />
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
