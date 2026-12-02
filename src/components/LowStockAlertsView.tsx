import { useEffect, useMemo, useRef, useState } from "react";
import {
  AlertOctagon,
  AlertTriangle,
  CheckCircle2,
  PackageCheck,
  PackagePlus,
  Search,
  ShieldAlert,
  SlidersHorizontal,
  X,
} from "lucide-react";
import type { TapeProduct } from "../data/inventoryDb";
import { tapeImages } from "../data/tapeImages";

export type EffectiveStockStatus = "Low" | "Critical" | "Out of Stock" | "Healthy";

interface LowStockAlertsViewProps {
  products: TapeProduct[];
  onReceiveStock: (sku: string, addedRolls: number, addedMetres: number) => void;
  notify: (message: string) => void;
}

function getEffectiveStatus(product: TapeProduct): EffectiveStockStatus {
  if (product.rolls <= 0 || product.metres <= 0) {
    return "Out of Stock";
  }
  return product.status;
}

function parseRollLength(standardLength: string): number {
  const num = Number.parseFloat(standardLength);
  return Number.isFinite(num) && num > 0 ? num : 50;
}

/**
 * Subtle 3D industrial warehouse shelf & low-stock tape roll gauge illustration
 * showing multi-tier storage bays with healthy green, low orange, and critical red rolls.
 */
function LowStockWarehouseCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let rafId = 0;
    const startTime = performance.now();

    const drawTapeRoll3D = (
      x: number,
      y: number,
      r: number,
      topColor: string,
      sideColor: string
    ) => {
      ctx.save();
      ctx.fillStyle = "rgba(24, 23, 27, 0.14)";
      ctx.beginPath();
      ctx.ellipse(x + 2, y + 8, r, r * 0.35, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = sideColor;
      ctx.beginPath();
      ctx.ellipse(x, y + 6, r, r * 0.42, 0, 0, Math.PI);
      ctx.lineTo(x - r, y);
      ctx.ellipse(x, y, r, r * 0.42, 0, Math.PI, 0, true);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = topColor;
      ctx.beginPath();
      ctx.ellipse(x, y, r, r * 0.42, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#d9b98e";
      ctx.beginPath();
      ctx.ellipse(x, y, r * 0.44, r * 0.18, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#242228";
      ctx.beginPath();
      ctx.ellipse(x, y, r * 0.24, r * 0.1, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };

    const render = (now: number) => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const cssW = Math.max(280, canvas.clientWidth);
      const cssH = Math.max(145, canvas.clientHeight);
      const w = Math.floor(cssW * dpr);
      const h = Math.floor(cssH * dpr);
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, cssW, cssH);

      const scale = Math.min(cssW / 420, cssH / 164);
      const ox = (cssW - 420 * scale) / 2;
      const oy = (cssH - 164 * scale) / 2;
      ctx.translate(ox, oy);
      ctx.scale(scale, scale);

      const t = prefersReducedMotion ? 1.2 : (now - startTime) * 0.001;
      const pulse = 0.55 + 0.45 * Math.sin(t * 3.2);

      // Subtle Floor Pad
      ctx.fillStyle = "#e4e2dc";
      ctx.beginPath();
      ctx.roundRect(14, 126, 392, 26, 8);
      ctx.fill();

      // Warehouse Rack Frame (Charcoal + Metallic Shelf Beams)
      ctx.fillStyle = "#26252b";
      ctx.beginPath();
      ctx.roundRect(28, 22, 8, 114, 3);
      ctx.roundRect(244, 22, 8, 114, 3);
      ctx.fill();

      // Upper Shelf (Healthy Green Stock)
      ctx.fillStyle = "#48454f";
      ctx.fillRect(32, 66, 216, 6);
      drawTapeRoll3D(68, 52, 13, "#ff7143", "#c92b04");
      drawTapeRoll3D(102, 52, 13, "#f3e7cc", "#c7b895");
      drawTapeRoll3D(136, 52, 13, "#ff7143", "#fd3706");
      drawTapeRoll3D(170, 52, 13, "#d8dde6", "#9aa1ae");
      // Healthy green rack LED
      ctx.fillStyle = "#22c55e";
      ctx.beginPath();
      ctx.arc(224, 54, 4, 0, Math.PI * 2);
      ctx.fill();

      // Lower Shelf (Low Orange + Critical Depleted Slot!)
      ctx.fillStyle = "#48454f";
      ctx.fillRect(32, 118, 216, 6);
      // One low roll remaining
      drawTapeRoll3D(70, 104, 13, "#ff7a4f", "#ea580c");
      // Empty dashed low-stock slots!
      ctx.save();
      ctx.strokeStyle = `rgba(253, 55, 6, ${0.4 + pulse * 0.45})`;
      ctx.lineWidth = 1.6;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.roundRect(102, 88, 32, 26, 5);
      ctx.roundRect(144, 88, 32, 26, 5);
      ctx.stroke();
      ctx.restore();

      // Alert Beacon inside lower rack
      ctx.fillStyle = `rgba(220, 38, 38, ${0.5 + pulse * 0.5})`;
      ctx.beginPath();
      ctx.arc(224, 102, 4.5, 0, Math.PI * 2);
      ctx.fill();

      // Right Side: Floating Threshold Monitor Dial Card
      const gx = 278;
      const gy = 26 + Math.sin(t * 1.4) * 2;
      ctx.fillStyle = "rgba(24,23,27,0.12)";
      ctx.beginPath();
      ctx.roundRect(gx + 3, 120, 118, 10, 5);
      ctx.fill();

      const cardGrad = ctx.createLinearGradient(gx, gy, gx + 120, gy + 94);
      cardGrad.addColorStop(0, "#ffffff");
      cardGrad.addColorStop(1, "#f2efe9");
      ctx.fillStyle = cardGrad;
      ctx.strokeStyle = "#d6d2cc";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.roundRect(gx, gy, 122, 92, 12);
      ctx.fill();
      ctx.stroke();

      // Circular Arc Threshold Meter inside card
      const cx = gx + 61;
      const cy = gy + 54;
      ctx.lineWidth = 8;
      ctx.lineCap = "round";

      // Background arc
      ctx.strokeStyle = "#e6e3dd";
      ctx.beginPath();
      ctx.arc(cx, cy, 28, Math.PI * 0.85, Math.PI * 2.15);
      ctx.stroke();

      // Warning Orange-to-Red active arc
      const arcGrad = ctx.createLinearGradient(cx - 28, cy, cx + 28, cy);
      arcGrad.addColorStop(0, "#dc2626");
      arcGrad.addColorStop(0.55, "#fd3706");
      arcGrad.addColorStop(1, "#22c55e");
      ctx.strokeStyle = arcGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, 28, Math.PI * 0.85, Math.PI * (1.35 + pulse * 0.14));
      ctx.stroke();

      // Center indicator dot
      ctx.fillStyle = "#fd3706";
      ctx.beginPath();
      ctx.arc(cx, cy, 5, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();

      if (!prefersReducedMotion) {
        rafId = window.requestAnimationFrame(render);
      }
    };

    rafId = window.requestAnimationFrame(render);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="alerts-rack-canvas"
      aria-label="3D warehouse shelf and stock threshold gauge illustration"
    />
  );
}

export function LowStockAlertsView({
  products,
  onReceiveStock,
  notify,
}: LowStockAlertsViewProps) {
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"Alerts" | EffectiveStockStatus>(
    "Alerts"
  );
  const [viewMode, setViewMode] = useState<"cards" | "table">("cards");

  // Restock Modal state
  const [restockTarget, setRestockTarget] = useState<TapeProduct | null>(null);
  const [restockSku, setRestockSku] = useState("");
  const [restockRolls, setRestockRolls] = useState("10");

  const stats = useMemo(() => {
    let low = 0;
    let critical = 0;
    let outOfStock = 0;
    let healthy = 0;

    for (const p of products) {
      const eff = getEffectiveStatus(p);
      if (eff === "Low") low += 1;
      else if (eff === "Critical") critical += 1;
      else if (eff === "Out of Stock") outOfStock += 1;
      else healthy += 1;
    }

    return {
      low,
      critical,
      outOfStock,
      healthy,
      totalAlerts: low + critical + outOfStock,
    };
  }, [products]);

  const alertProducts = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products
      .map((p) => ({ product: p, effStatus: getEffectiveStatus(p) }))
      .filter(({ product, effStatus }) => {
        const matchStatus =
          statusFilter === "Alerts"
            ? effStatus !== "Healthy"
            : effStatus === statusFilter;
        const matchQuery =
          !q ||
          product.name.toLowerCase().includes(q) ||
          product.sku.toLowerCase().includes(q) ||
          product.category.toLowerCase().includes(q);
        return matchStatus && matchQuery;
      });
  }, [products, query, statusFilter]);

  const openRestockModal = (preferred?: TapeProduct) => {
    const fallback =
      preferred ??
      products.find((p) => getEffectiveStatus(p) !== "Healthy") ??
      products[0] ??
      null;
    if (!fallback) return;
    setRestockTarget(fallback);
    setRestockSku(fallback.sku);
    setRestockRolls("12");
  };

  const selectedRestockProduct = useMemo(
    () => products.find((p) => p.sku === restockSku) ?? restockTarget,
    [products, restockSku, restockTarget]
  );

  const handleConfirmRestock = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRestockProduct) return;
    const rollsNum = Math.max(1, Math.round(Number(restockRolls) || 0));
    const rollLen = parseRollLength(selectedRestockProduct.standardLength);
    const addedMetres = rollsNum * rollLen;
    onReceiveStock(selectedRestockProduct.sku, rollsNum, addedMetres);
    setRestockTarget(null);
    notify(
      `Restocked ${selectedRestockProduct.name}: +${rollsNum} rolls (+${addedMetres} m).`
    );
  };

  const statusCssKey = (status: EffectiveStockStatus) => {
    if (status === "Out of Stock") return "out";
    if (status === "Critical") return "critical";
    if (status === "Low") return "low";
    return "healthy";
  };

  return (
    <div className="alerts-stage">
      {/* Light Industrial Background Shapes & Gradients */}
      <div className="alerts-bg" aria-hidden="true">
        <div className="alerts-bg-grid" />
        <div className="alerts-bg-hatch" />
        <div className="alerts-bg-glow alerts-bg-glow--orange" />
        <div className="alerts-bg-glow alerts-bg-glow--charcoal" />
      </div>

      {/* Prominent Header + Subtle 3D Shelf Illustration */}
      <div className="alerts-hero-grid">
        <div className="page-intro alerts-page-intro">
          <div>
            <span className="alerts-eyebrow">
              <ShieldAlert size={12} /> THRESHOLD &amp; REPLENISHMENT CONTROL
            </span>
            <h2>Low Stock Alerts</h2>
            <div className="alerts-heading-bar" aria-hidden="true" />
            <p>
              {stats.totalAlerts} products currently below minimum stock threshold across Motobond
              warehouse bays.
            </p>
          </div>

          <div className="alerts-header-actions">
            <div className="alerts-view-switch" role="group" aria-label="Alert layout mode">
              <button
                type="button"
                className={viewMode === "cards" ? "active" : ""}
                onClick={() => setViewMode("cards")}
              >
                Alert Cards
              </button>
              <button
                type="button"
                className={viewMode === "table" ? "active" : ""}
                onClick={() => setViewMode("table")}
              >
                Alert Table
              </button>
            </div>
            <button
              type="button"
              className="alerts-restock-btn"
              onClick={() => openRestockModal()}
            >
              <PackagePlus size={17} /> Restock
            </button>
          </div>
        </div>

        <section
          className="alerts-visual-panel"
          aria-label="Warehouse rack threshold monitoring illustration"
        >
          <div className="alerts-visual-head">
            <div>
              <span>WAREHOUSE RACK THRESHOLD</span>
              <strong>Stock Replenishment Monitor</strong>
            </div>
            <span className="alerts-total-pill">{stats.totalAlerts} Active Alerts</span>
          </div>
          <div className="alerts-canvas-box">
            <LowStockWarehouseCanvas />
          </div>
        </section>
      </div>

      {/* Distinct Four-Colour Status Summary Cards (Low = Orange, Critical = Red, Out of Stock = Charcoal/Deep Red, Healthy = Green) */}
      <div className="alerts-kpi-grid" aria-label="Stock status summary">
        <button
          type="button"
          className={`alerts-kpi-card is-low ${statusFilter === "Low" ? "is-selected" : ""}`}
          onClick={() => setStatusFilter(statusFilter === "Low" ? "Alerts" : "Low")}
        >
          <div className="alerts-kpi-top">
            <span className="alerts-kpi-title">
              <i className="alerts-dot is-low" /> Low Stock
            </span>
            <AlertTriangle size={16} />
          </div>
          <strong>{stats.low}</strong>
          <small>Below safety buffer threshold</small>
        </button>

        <button
          type="button"
          className={`alerts-kpi-card is-critical ${
            statusFilter === "Critical" ? "is-selected" : ""
          }`}
          onClick={() =>
            setStatusFilter(statusFilter === "Critical" ? "Alerts" : "Critical")
          }
        >
          <div className="alerts-kpi-top">
            <span className="alerts-kpi-title">
              <i className="alerts-dot is-critical" /> Critical Stock
            </span>
            <AlertOctagon size={16} />
          </div>
          <strong>{stats.critical}</strong>
          <small>Urgent roll replenishment required</small>
        </button>

        <button
          type="button"
          className={`alerts-kpi-card is-out ${
            statusFilter === "Out of Stock" ? "is-selected" : ""
          }`}
          onClick={() =>
            setStatusFilter(statusFilter === "Out of Stock" ? "Alerts" : "Out of Stock")
          }
        >
          <div className="alerts-kpi-top">
            <span className="alerts-kpi-title">
              <i className="alerts-dot is-out" /> Out of Stock
            </span>
            <ShieldAlert size={16} />
          </div>
          <strong>{stats.outOfStock}</strong>
          <small>Zero available rolls on shelf</small>
        </button>

        <button
          type="button"
          className={`alerts-kpi-card is-healthy ${
            statusFilter === "Healthy" ? "is-selected" : ""
          }`}
          onClick={() =>
            setStatusFilter(statusFilter === "Healthy" ? "Alerts" : "Healthy")
          }
        >
          <div className="alerts-kpi-top">
            <span className="alerts-kpi-title">
              <i className="alerts-dot is-healthy" /> Healthy Stock
            </span>
            <CheckCircle2 size={16} />
          </div>
          <strong>{stats.healthy}</strong>
          <small>Normal operating stock levels</small>
        </button>
      </div>

      {/* Filter Toolbar */}
      <section className="panel alerts-toolbar-panel">
        <div className="toolbar">
          <label className="search-box">
            <Search size={16} />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search alert product name, SKU or category..."
            />
          </label>
          <label className="select-box">
            <SlidersHorizontal size={15} />
            <select
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(e.target.value as "Alerts" | EffectiveStockStatus)
              }
            >
              <option value="Alerts">All Alerts ({stats.totalAlerts})</option>
              <option value="Low">Low Stock ({stats.low})</option>
              <option value="Critical">Critical Stock ({stats.critical})</option>
              <option value="Out of Stock">Out of Stock ({stats.outOfStock})</option>
              <option value="Healthy">Healthy Stock ({stats.healthy})</option>
            </select>
          </label>
          <span>Showing {alertProducts.length} items</span>
        </div>
      </section>

      {/* Alert Cards or Table View */}
      {alertProducts.length === 0 ? (
        <section className="panel alerts-empty-panel">
          <PackageCheck size={34} />
          <h3>No matching stock alerts</h3>
          <p>
            {statusFilter === "Alerts"
              ? "All catalog SKUs are operating above their minimum stock threshold."
              : `No products matched ${statusFilter} with the current search.`}
          </p>
          {statusFilter !== "Alerts" && (
            <button
              type="button"
              className="btn-secondary"
              onClick={() => {
                setStatusFilter("Alerts");
                setQuery("");
              }}
            >
              Show Active Alerts
            </button>
          )}
        </section>
      ) : viewMode === "cards" ? (
        <section className="alerts-cards-grid" aria-label="Low stock alert items">
          {alertProducts.map(({ product: p, effStatus }) => {
            const key = statusCssKey(effStatus);
            const ratioPct = Math.min(
              100,
              Math.max(4, Math.round((p.metres / Math.max(1, p.minimumMetres)) * 100))
            );
            return (
              <article key={p.sku} className={`alerts-item-card is-${key}`}>
                <div className="alerts-item-top">
                  <div className="alerts-item-thumb-wrap">
                    <img src={tapeImages[p.imageKey]} alt={p.name} />
                    <div>
                      <span className="alerts-sku-pill">{p.sku}</span>
                      <small>{p.category}</small>
                    </div>
                  </div>
                  <span className={`alerts-status-badge is-${key}`}>
                    <i />
                    {effStatus}
                  </span>
                </div>

                <h4 className="alerts-item-name">{p.name}</h4>

                <div className="alerts-item-metrics">
                  <div className="alerts-metric-box">
                    <span>Available Stock</span>
                    <strong>
                      {p.metres.toLocaleString()} m <small>({p.rolls} rolls)</small>
                    </strong>
                  </div>
                  <div className="alerts-metric-box">
                    <span>Minimum Stock</span>
                    <strong>{p.minimumMetres.toLocaleString()} m</strong>
                  </div>
                </div>

                <div className="alerts-threshold-meter">
                  <div className="alerts-meter-labels">
                    <span>Threshold Coverage</span>
                    <b>{ratioPct}%</b>
                  </div>
                  <div className="alerts-meter-track">
                    <div
                      className={`alerts-meter-fill is-${key}`}
                      style={{ width: `${ratioPct}%` }}
                    />
                  </div>
                </div>

                <div className="alerts-item-footer">
                  <small>
                    Spec: {p.width} × {p.thickness}
                  </small>
                  <button
                    type="button"
                    className="alerts-card-restock"
                    onClick={() => openRestockModal(p)}
                  >
                    <PackagePlus size={14} /> Restock
                  </button>
                </div>
              </article>
            );
          })}
        </section>
      ) : (
        <section className="panel inventory-panel alerts-table-panel">
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Category</th>
                  <th>Rolls</th>
                  <th>Available / Minimum</th>
                  <th>Status</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {alertProducts.map(({ product: p, effStatus }) => {
                  const key = statusCssKey(effStatus);
                  return (
                    <tr key={p.sku}>
                      <td>
                        <div className="table-product-cell">
                          <img className="table-thumb" src={tapeImages[p.imageKey]} alt={p.name} />
                          <div>
                            <strong>{p.name}</strong>
                            <small className="cell-sub">{p.sku}</small>
                          </div>
                        </div>
                      </td>
                      <td>{p.category}</td>
                      <td>{p.rolls}</td>
                      <td>
                        <strong>{p.metres.toLocaleString()} m</strong> /{" "}
                        {p.minimumMetres.toLocaleString()} m
                      </td>
                      <td>
                        <span className={`alerts-status-badge is-${key}`}>
                          <i />
                          {effStatus}
                        </span>
                      </td>
                      <td>
                        <button
                          type="button"
                          className="alerts-card-restock"
                          onClick={() => openRestockModal(p)}
                        >
                          <PackagePlus size={14} /> Restock
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Quick Restock Modal wired to live Inventory & Movements DB */}
      {restockTarget && selectedRestockProduct && (
        <div className="vendors-modal-backdrop" role="dialog" aria-modal="true" aria-label="Restock Inventory SKU">
          <div className="vendors-modal-card vendors-modal-card--detail">
            <div className="vendors-modal-header">
              <div>
                <span className="vendors-eyebrow">STOCK REPLENISHMENT · {selectedRestockProduct.sku}</span>
                <h3>Restock Product Rolls</h3>
              </div>
              <button
                type="button"
                className="vendors-modal-close"
                onClick={() => setRestockTarget(null)}
                aria-label="Close restock modal"
              >
                <X size={18} />
              </button>
            </div>

            <form className="vendors-form" onSubmit={handleConfirmRestock}>
              <div className="vendors-form-grid">
                <label className="vendors-field vendors-field--full">
                  <span>Select Product to Restock</span>
                  <select
                    value={restockSku}
                    onChange={(e) => setRestockSku(e.target.value)}
                  >
                    {products.map((p) => (
                      <option key={p.sku} value={p.sku}>
                        {p.sku} — {p.name} ({p.rolls} rolls / {p.metres} m)
                      </option>
                    ))}
                  </select>
                </label>

                <label className="vendors-field">
                  <span>Added Rolls Quantity</span>
                  <input
                    type="number"
                    min={1}
                    max={500}
                    value={restockRolls}
                    onChange={(e) => setRestockRolls(e.target.value)}
                    required
                  />
                </label>

                <div className="vendors-field">
                  <span>Calculated Linear Metres</span>
                  <div className="vendors-input-wrap is-readonly">
                    <input
                      type="text"
                      readOnly
                      value={`+${Math.max(1, Math.round(Number(restockRolls) || 0)) * parseRollLength(selectedRestockProduct.standardLength)} m (${selectedRestockProduct.standardLength} / roll)`}
                    />
                  </div>
                </div>
              </div>

              <div className="vendors-form-footer">
                <button
                  type="button"
                  className="btn-secondary vendors-cancel-btn"
                  onClick={() => setRestockTarget(null)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn-primary vendors-save-btn">
                  <PackagePlus size={16} /> Confirm Restock
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default LowStockAlertsView;
