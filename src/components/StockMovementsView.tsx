import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowDownRight,
  ArrowUpRight,
  ClipboardCheck,
  Clock,
  Download,
  Layers,
  MinusCircle,
  PlusCircle,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Sliders,
} from "lucide-react";
import type { TapeProduct } from "../data/inventoryDb";

export type StockMovementRow = [string, string, string, string, string];

export interface StockAuditMeta {
  sku: string;
  previousMetres: number;
  updatedMetres: number;
  rollsDelta?: number;
  employee: string;
}

interface StockMovementsViewProps {
  movements: StockMovementRow[];
  products: TapeProduct[];
  auditMeta: Record<string, StockAuditMeta>;
  onExportSuccess?: (message: string) => void;
}

/**
 * Formats existing timestamp strings so the date portion remains unchanged
 * and any HH:mm (or AM/PM) time displays in 24-hour HH:mm:ss format.
 */
function formatDateWith24hSeconds(raw: string): string {
  const ampmMatch = /^(.*?)(\d{1,2}):(\d{2})(?::(\d{2}))?\s*(AM|PM)$/i.exec(raw.trim());
  if (ampmMatch) {
    const [, prefix, hhStr, mm, ss = "00", mer] = ampmMatch;
    let hh = Number.parseInt(hhStr, 10);
    if (mer.toUpperCase() === "PM" && hh < 12) hh += 12;
    if (mer.toUpperCase() === "AM" && hh === 12) hh = 0;
    return `${prefix}${String(hh).padStart(2, "0")}:${mm}:${ss}`;
  }
  const hmMatch = /^(.*?)(\d{1,2}):(\d{2})$/.exec(raw.trim());
  if (hmMatch) {
    const [, prefix, hhStr, mm] = hmMatch;
    return `${prefix}${hhStr.padStart(2, "0")}:${mm}:00`;
  }
  return raw;
}

/**
 * Animated 3D industrial conveyor & warehouse tape movement illustration:
 * shows orange, green-tagged and charcoal tape rolls gliding along a powered
 * warehouse roller conveyor between incoming receipt and dispatch zones.
 */
function StockMovementConveyorCanvas() {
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
      sideColor: string,
      badgeColor?: string
    ) => {
      ctx.save();
      ctx.fillStyle = "rgba(24, 23, 27, 0.14)";
      ctx.beginPath();
      ctx.ellipse(x + 2, y + 9, r, r * 0.36, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = sideColor;
      ctx.beginPath();
      ctx.ellipse(x, y + 7, r, r * 0.42, 0, 0, Math.PI);
      ctx.lineTo(x - r, y);
      ctx.ellipse(x, y, r, r * 0.42, 0, Math.PI, 0, true);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = topColor;
      ctx.beginPath();
      ctx.ellipse(x, y, r, r * 0.42, 0, 0, Math.PI * 2);
      ctx.fill();

      // Core
      ctx.fillStyle = "#d9b98c";
      ctx.beginPath();
      ctx.ellipse(x, y, r * 0.44, r * 0.18, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#26252b";
      ctx.beginPath();
      ctx.ellipse(x, y, r * 0.23, r * 0.1, 0, 0, Math.PI * 2);
      ctx.fill();

      if (badgeColor) {
        ctx.fillStyle = badgeColor;
        ctx.beginPath();
        ctx.arc(x + r * 0.65, y - r * 0.52, 4, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    };

    const render = (now: number) => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const cssW = Math.max(280, canvas.clientWidth);
      const cssH = Math.max(150, canvas.clientHeight);
      const w = Math.floor(cssW * dpr);
      const h = Math.floor(cssH * dpr);
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, cssW, cssH);

      const scale = Math.min(cssW / 440, cssH / 168);
      const ox = (cssW - 440 * scale) / 2;
      const oy = (cssH - 168 * scale) / 2;
      ctx.translate(ox, oy);
      ctx.scale(scale, scale);

      const t = prefersReducedMotion ? 1.5 : (now - startTime) * 0.001;

      // Clean architectural floor pad
      const floorGrad = ctx.createLinearGradient(0, 114, 0, 160);
      floorGrad.addColorStop(0, "#eceae5");
      floorGrad.addColorStop(1, "#dddbd4");
      ctx.fillStyle = floorGrad;
      ctx.beginPath();
      ctx.roundRect(14, 120, 412, 34, 10);
      ctx.fill();

      // Left Inward Portal Frame (Green Accent = Additions)
      ctx.fillStyle = "#f2fbf5";
      ctx.strokeStyle = "#22c55e";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.roundRect(22, 36, 62, 74, 8);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#16a34a";
      ctx.beginPath();
      ctx.roundRect(30, 44, 46, 8, 4);
      ctx.fill();

      // Right Dispatch Portal Frame (Orange Accent = Cuts & Outward)
      ctx.fillStyle = "#fff4ef";
      ctx.strokeStyle = "#fd3706";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.roundRect(356, 36, 62, 74, 8);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#fd3706";
      ctx.beginPath();
      ctx.roundRect(364, 44, 46, 8, 4);
      ctx.fill();

      // Central Powered Industrial Conveyor Frame
      ctx.fillStyle = "#25242a";
      ctx.beginPath();
      ctx.roundRect(44, 102, 352, 20, 5);
      ctx.fill();
      // Orange safety lip + Green status rail highlight
      ctx.fillStyle = "#fd3706";
      ctx.fillRect(46, 102, 348, 3);
      ctx.fillStyle = "#22c55e";
      ctx.fillRect(46, 119, 130, 2);

      // Spinning Rollers across Conveyor
      for (let i = 0; i < 15; i++) {
        const rx = 56 + i * 23;
        ctx.save();
        ctx.translate(rx, 112);
        ctx.fillStyle = "#d5d8e0";
        ctx.beginPath();
        ctx.arc(0, 0, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.rotate(t * 3.6);
        ctx.strokeStyle = "#fd3706";
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(-3.5, 0);
        ctx.lineTo(3.5, 0);
        ctx.stroke();
        ctx.restore();
      }

      // Moving Tape Rolls & Inventory Boxes Along the Conveyor
      const beltSpan = 260;
      const drawTravellingItem = (phaseOffset: number, kind: "orangeRoll" | "creamRoll" | "carton" | "charcoalRoll") => {
        const u = ((t * 0.22 + phaseOffset) % 1 + 1) % 1;
        const px = 86 + u * beltSpan;
        const fade = u < 0.08 ? u / 0.08 : u > 0.92 ? (1 - u) / 0.08 : 1;
        ctx.save();
        ctx.globalAlpha = fade;
        if (kind === "orangeRoll") {
          drawTapeRoll3D(px, 86, 16, "#ff7143", "#c92b04", "#22c55e");
        } else if (kind === "creamRoll") {
          drawTapeRoll3D(px, 88, 14, "#f4e9cd", "#c7b895");
        } else if (kind === "charcoalRoll") {
          drawTapeRoll3D(px, 87, 15, "#424550", "#22242a", "#fd3706");
        } else {
          // Sealed Inventory Carton with Orange Tape Band
          const bx = px - 18;
          ctx.fillStyle = "#e4c59b";
          ctx.strokeStyle = "#9e7c52";
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.roundRect(bx, 68, 36, 31, 4);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = "#fd3706";
          ctx.fillRect(bx + 13, 68, 10, 31);
        }
        ctx.restore();
      };

      drawTravellingItem(0.05, "orangeRoll");
      drawTravellingItem(0.3, "carton");
      drawTravellingItem(0.56, "creamRoll");
      drawTravellingItem(0.82, "charcoalRoll");

      // Overhead Optical Warehouse Tracker Arch
      ctx.fillStyle = "#2b2930";
      ctx.beginPath();
      ctx.roundRect(198, 22, 44, 14, 5);
      ctx.fill();
      ctx.fillStyle = "#fd3706";
      ctx.beginPath();
      ctx.roundRect(212, 26, 16, 4, 2);
      ctx.fill();

      const scanPulse = 0.25 + 0.35 * Math.sin(t * 3.8);
      ctx.strokeStyle = `rgba(253, 55, 6, ${scanPulse})`;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(220, 36);
      ctx.lineTo(200, 92);
      ctx.moveTo(220, 36);
      ctx.lineTo(240, 92);
      ctx.stroke();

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
      className="movements-conveyor-canvas"
      aria-label="Animated 3D industrial conveyor belt moving adhesive tape rolls and cartons through warehouse tracking"
    />
  );
}

export function StockMovementsView({
  movements,
  products,
  auditMeta,
  onExportSuccess,
}: StockMovementsViewProps) {
  const [query, setQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState("All");
  const [viewMode, setViewMode] = useState<"cards" | "table">("cards");

  const productByName = useMemo(() => {
    const map = new Map<string, TapeProduct>();
    for (const p of products) {
      map.set(p.name, p);
    }
    return map;
  }, [products]);

  const enriched = useMemo(() => {
    let addedMetres = 0;
    let reducedMetres = 0;
    let auditReceipts = 0;
    let adjustmentsCount = 0;
    let cutsCount = 0;

    const items = movements.map((row, idx) => {
      const [rawTime, productName, rollId, qtyStr, txType] = row;
      const isPositive = qtyStr.trim().startsWith("+");
      const absQty = Math.abs(Number.parseFloat(qtyStr) || 0);
      const formattedQty = `${isPositive ? "+" : "-"}${absQty} m`;

      if (isPositive) {
        addedMetres += absQty;
      } else {
        reducedMetres += absQty;
      }

      if (txType === "Stock receipt") auditReceipts += 1;
      else if (txType === "Adjustment") adjustmentsCount += 1;
      else cutsCount += 1;

      const meta = auditMeta[`${rollId}-${idx}`] ?? auditMeta[rollId];
      const matchedProduct = productByName.get(productName);

      return {
        idx,
        displayTime: formatDateWith24hSeconds(rawTime),
        rawTime,
        productName,
        rollId,
        qtyStr: formattedQty,
        isPositive,
        txType,
        sku: meta?.sku ?? matchedProduct?.sku ?? "N/A",
        category: matchedProduct?.category ?? "Industrial Tape",
        specs: matchedProduct ? `${matchedProduct.width} × ${matchedProduct.thickness}` : "Standard spec",
        employee: meta?.employee ?? "Warehouse Shift Log",
        previousMetres: meta?.previousMetres,
        updatedMetres: meta?.updatedMetres,
      };
    });

    return {
      items,
      addedMetres,
      reducedMetres,
      auditReceipts,
      adjustmentsCount,
      cutsCount,
    };
  }, [movements, auditMeta, productByName]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return enriched.items.filter((item) => {
      const matchQuery =
        !q ||
        item.productName.toLowerCase().includes(q) ||
        item.rollId.toLowerCase().includes(q) ||
        item.sku.toLowerCase().includes(q) ||
        item.txType.toLowerCase().includes(q);
      const matchType =
        typeFilter === "All" ||
        (typeFilter === "Positive" && item.isPositive) ||
        (typeFilter === "Negative" && !item.isPositive) ||
        item.txType === typeFilter;
      return matchQuery && matchType;
    });
  }, [enriched.items, query, typeFilter]);

  const handleExportCsv = () => {
    const header = [
      "Date & Time",
      "Product",
      "Roll ID",
      "SKU",
      "Quantity",
      "Transaction Type",
      "Operator",
    ];
    const escapeCell = (val: string) => `"${val.replace(/"/g, '""')}"`;
    const lines = [
      header.map(escapeCell).join(","),
      ...filtered.map((item) =>
        [
          item.displayTime,
          item.productName,
          item.rollId,
          item.sku,
          item.qtyStr,
          item.txType,
          item.employee,
        ]
          .map(escapeCell)
          .join(",")
      ),
    ];
    const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "motobond-stock-movements.csv";
    link.click();
    URL.revokeObjectURL(url);
    onExportSuccess?.(`Exported ${filtered.length} stock movement records.`);
  };

  return (
    <div className="movements-stage">
      {/* Layered Light Orange-Green-Grey Backdrop */}
      <div className="movements-bg" aria-hidden="true">
        <div className="movements-bg-grid" />
        <div className="movements-bg-glow movements-bg-glow--orange" />
        <div className="movements-bg-glow movements-bg-glow--green" />
      </div>

      {/* Header + 3D Warehouse Movement Illustration */}
      <div className="movements-hero-grid">
        <div className="page-intro movements-page-intro">
          <div>
            <span className="movements-eyebrow">
              <Layers size={12} /> WAREHOUSE MATERIAL CONTROL
            </span>
            <h2>Stock Movements</h2>
            <p>
              Monitor real-time warehouse receipts, tape cutting reductions, roll audit trails and
              inventory adjustments across all bays.
            </p>
          </div>
          <div className="movements-header-actions">
            <div className="movements-view-switch" role="group" aria-label="Layout view mode">
              <button
                type="button"
                className={viewMode === "cards" ? "active" : ""}
                onClick={() => setViewMode("cards")}
              >
                Movement Cards
              </button>
              <button
                type="button"
                className={viewMode === "table" ? "active" : ""}
                onClick={() => setViewMode("table")}
              >
                Ledger Table
              </button>
            </div>
            <button
              type="button"
              className="btn-secondary movements-export-btn"
              onClick={handleExportCsv}
            >
              <Download size={15} /> Export CSV
            </button>
          </div>
        </div>

        <section
          className="movements-visual-card"
          aria-label="Warehouse conveyor and roll movement illustration"
        >
          <div className="movements-visual-head">
            <div>
              <span>CONVEYOR &amp; LOGISTICS TRACKER</span>
              <strong>Live Tape Roll Movement Flow</strong>
            </div>
            <div className="movements-flow-dots">
              <span className="is-in">
                <PlusCircle size={12} /> +{enriched.addedMetres} m
              </span>
              <span className="is-out">
                <MinusCircle size={12} /> -{enriched.reducedMetres} m
              </span>
            </div>
          </div>
          <div className="movements-canvas-wrap">
            <StockMovementConveyorCanvas />
          </div>
        </section>
      </div>

      {/* Prominent Audit & Stock Adjustment Control Sections */}
      <div className="movements-control-grid">
        <section className="movements-control-card movements-control-card--audit">
          <div className="movements-control-head">
            <span className="movements-control-icon is-audit">
              <ClipboardCheck size={20} />
            </span>
            <div>
              <h3>Audit</h3>
              <small>Verified lot &amp; stock receipt traceability</small>
            </div>
            <span className="movements-status-pill is-green">
              <ShieldCheck size={12} /> {enriched.auditReceipts} Receipts Verified
            </span>
          </div>
          <div className="movements-control-metrics">
            <div className="movements-stat-box is-green">
              <span>Total Inward Additions</span>
              <strong>+{enriched.addedMetres.toLocaleString()} m</strong>
            </div>
            <div className="movements-stat-box">
              <span>Tracked Movements</span>
              <strong>{enriched.items.length} Records</strong>
            </div>
          </div>
        </section>

        <section className="movements-control-card movements-control-card--adj">
          <div className="movements-control-head">
            <span className="movements-control-icon is-adj">
              <Sliders size={20} />
            </span>
            <div>
              <h3>Stock Adjustment</h3>
              <small>Tape cutting &amp; reconciliation reductions</small>
            </div>
            <span className="movements-status-pill is-orange">
              {enriched.cutsCount + enriched.adjustmentsCount} Reductions Logged
            </span>
          </div>
          <div className="movements-control-metrics">
            <div className="movements-stat-box is-red">
              <span>Total Outward &amp; Cuts</span>
              <strong>-{enriched.reducedMetres.toLocaleString()} m</strong>
            </div>
            <div className="movements-stat-box">
              <span>Manual Adjustments</span>
              <strong>{enriched.adjustmentsCount} Entries</strong>
            </div>
          </div>
        </section>
      </div>

      {/* Search & Filter Toolbar */}
      <section className="panel movements-filter-panel">
        <div className="toolbar">
          <label className="search-box">
            <Search size={16} />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search product name, Roll ID, SKU or transaction type..."
            />
          </label>
          <label className="select-box">
            <SlidersHorizontal size={15} />
            <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}>
              <option value="All">All movements</option>
              <option value="Positive">Additions (+)</option>
              <option value="Negative">Reductions (-)</option>
              <option value="Stock receipt">Stock receipt</option>
              <option value="Tape cut">Tape cut</option>
              <option value="Adjustment">Adjustment</option>
            </select>
          </label>
          <span>
            {filtered.length} of {enriched.items.length} movements
          </span>
        </div>
      </section>

      {/* Stock Movement Records */}
      {viewMode === "cards" ? (
        <section className="movements-records-grid" aria-label="Stock movement records">
          {filtered.map((item) => (
            <article
              key={`${item.rollId}-${item.idx}`}
              className={`movements-record-card ${
                item.isPositive ? "is-positive" : "is-negative"
              }`}
            >
              <div className="movements-record-top">
                <div className="movements-time-chip">
                  <Clock size={13} />
                  <span>{item.displayTime}</span>
                </div>
                <span
                  className={`badge badge--${
                    item.txType === "Stock receipt"
                      ? "receipt"
                      : item.txType === "Adjustment"
                        ? "adjustment"
                        : "cut"
                  }`}
                >
                  {item.txType}
                </span>
              </div>

              <div className="movements-record-main">
                <div className="movements-product-info">
                  <div className="movements-id-row">
                    <code className="movements-roll-code">{item.rollId}</code>
                    <span className="movements-sku-chip">{item.sku}</span>
                  </div>
                  <h4>{item.productName}</h4>
                  <small>
                    {item.category} · {item.specs} · {item.employee}
                  </small>
                </div>

                <div
                  className={`movements-qty-pill ${item.isPositive ? "is-pos" : "is-neg"}`}
                >
                  {item.isPositive ? (
                    <ArrowUpRight size={17} />
                  ) : (
                    <ArrowDownRight size={17} />
                  )}
                  <strong>{item.qtyStr}</strong>
                </div>
              </div>

              {(item.previousMetres !== undefined || item.updatedMetres !== undefined) && (
                <div className="movements-record-meta">
                  <span>Stock Balance Transition:</span>
                  <b>
                    {item.previousMetres?.toLocaleString() ?? "—"} m →{" "}
                    {item.updatedMetres?.toLocaleString() ?? "—"} m
                  </b>
                </div>
              )}
            </article>
          ))}
        </section>
      ) : (
        <section className="panel inventory-panel movements-table-panel">
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Date &amp; time</th>
                  <th>Product</th>
                  <th>Roll ID</th>
                  <th>Quantity</th>
                  <th>Transaction type</th>
                  <th>Attached info</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((item) => (
                  <tr key={`${item.rollId}-${item.idx}`}>
                    <td>{item.displayTime}</td>
                    <td>
                      <strong>{item.productName}</strong>
                      <small className="cell-sub">
                        {item.sku} · {item.specs}
                      </small>
                    </td>
                    <td>
                      <code className="movements-roll-code">{item.rollId}</code>
                    </td>
                    <td>
                      <span
                        className={`movements-qty-inline ${
                          item.isPositive ? "is-pos" : "is-neg"
                        }`}
                      >
                        {item.isPositive ? (
                          <PlusCircle size={13} />
                        ) : (
                          <MinusCircle size={13} />
                        )}
                        {item.qtyStr}
                      </span>
                    </td>
                    <td>
                      <span
                        className={`badge badge--${
                          item.txType === "Stock receipt"
                            ? "receipt"
                            : item.txType === "Adjustment"
                              ? "adjustment"
                              : "cut"
                        }`}
                      >
                        {item.txType}
                      </span>
                    </td>
                    <td>
                      <small className="movements-attached-info">
                        {item.previousMetres !== undefined && item.updatedMetres !== undefined
                          ? `${item.previousMetres}m → ${item.updatedMetres}m · ${item.employee}`
                          : item.employee}
                      </small>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}

export default StockMovementsView;
