import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowDownLeft,
  Building2,
  ClipboardCheck,
  Download,
  FileSpreadsheet,
  PackageCheck,
  Search,
  SlidersHorizontal,
} from "lucide-react";
import type { TapeProduct } from "../data/inventoryDb";
import type { VendorRecord } from "../data/vendorDb";
import type { ApiPurchaseReceipt } from "../services/api";

export type PurchaseMovementRow = [string, string, string, string, string];

interface PurchaseHistoryViewProps {
  movements: PurchaseMovementRow[];
  purchases?: ApiPurchaseReceipt[];
  products: TapeProduct[];
  vendors: VendorRecord[];
  onExportSuccess?: (message: string) => void;
}

/**
 * Animated 3D-shaded Canvas illustration depicting incoming warehouse procurement:
 * delivery cartons, stacked #FD3706 adhesive tape rolls, inspection rollers, and PO verification.
 */
function PurchaseReceivingCanvas() {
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
      ctx.ellipse(x + 2, y + 8, r, r * 0.36, 0, 0, Math.PI * 2);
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

      ctx.fillStyle = "#d4b082";
      ctx.beginPath();
      ctx.ellipse(x, y, r * 0.44, r * 0.18, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#2b2930";
      ctx.beginPath();
      ctx.ellipse(x, y, r * 0.24, r * 0.1, 0, 0, Math.PI * 2);
      ctx.fill();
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

      const t = prefersReducedMotion ? 1.4 : (now - startTime) * 0.001;

      // Receiving Platform Slab
      const floorGrad = ctx.createLinearGradient(0, 114, 0, 162);
      floorGrad.addColorStop(0, "#eae7e1");
      floorGrad.addColorStop(1, "#dad6ce");
      ctx.fillStyle = floorGrad;
      ctx.beginPath();
      ctx.roundRect(14, 118, 412, 38, 10);
      ctx.fill();

      // Receiving Roller Bed
      ctx.fillStyle = "#26252c";
      ctx.beginPath();
      ctx.roundRect(24, 108, 250, 14, 4);
      ctx.fill();
      ctx.fillStyle = "#fd3706";
      ctx.fillRect(26, 108, 246, 3);

      for (let i = 0; i < 11; i++) {
        const rx = 36 + i * 22;
        ctx.save();
        ctx.translate(rx, 116);
        ctx.fillStyle = "#d5d8e0";
        ctx.beginPath();
        ctx.arc(0, 0, 4.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.rotate(t * 3.2);
        ctx.strokeStyle = "#fd3706";
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(-3, 0);
        ctx.lineTo(3, 0);
        ctx.stroke();
        ctx.restore();
      }

      // Incoming Sealed Delivery Carton & Orange Tape Rolls Gliding Across Rollers
      const shiftX = Math.sin(t * 0.9) * 16;

      // Carton 1 with orange Motobond tape strip
      const c1x = 46 + shiftX;
      ctx.fillStyle = "rgba(24,23,27,0.14)";
      ctx.beginPath();
      ctx.roundRect(c1x + 2, 102, 52, 8, 4);
      ctx.fill();

      const cartonGrad = ctx.createLinearGradient(c1x, 62, c1x + 52, 108);
      cartonGrad.addColorStop(0, "#e5c79e");
      cartonGrad.addColorStop(1, "#be9a6b");
      ctx.fillStyle = cartonGrad;
      ctx.strokeStyle = "#9d7c51";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.roundRect(c1x, 64, 52, 42, 5);
      ctx.fill();
      ctx.stroke();
      // Top orange sealing tape band
      ctx.fillStyle = "#fd3706";
      ctx.fillRect(c1x + 20, 64, 12, 42);
      // Crisp white shipping label block
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(c1x + 5, 73, 12, 14);

      // Stacked Orange & Masking Tape Rolls Arriving Behind Carton
      drawTapeRoll3D(138 + shiftX, 92, 16, "#ff7143", "#c92b04");
      drawTapeRoll3D(138 + shiftX, 76, 13, "#f3e7ca", "#c8b996");
      drawTapeRoll3D(196 + shiftX, 92, 15, "#ff7446", "#fd3706");

      // Warehouse Receiving Arch / Optical Verification Gate
      ctx.fillStyle = "#242228";
      ctx.beginPath();
      ctx.roundRect(224, 34, 12, 76, 4);
      ctx.roundRect(220, 28, 36, 12, 5);
      ctx.fill();
      const beamAlpha = 0.4 + 0.4 * Math.sin(t * 3.4);
      ctx.strokeStyle = `rgba(253, 55, 6, ${beamAlpha})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(234, 40);
      ctx.lineTo(208 + shiftX * 0.4, 96);
      ctx.stroke();

      // Right Side: Floating 3D Purchase Order & Invoice Terminal Card
      const cardX = 294;
      const cardY = 26 + Math.sin(t * 1.4) * 2.5;
      ctx.fillStyle = "rgba(24,23,27,0.12)";
      ctx.beginPath();
      ctx.roundRect(cardX + 4, 108, 118, 12, 6);
      ctx.fill();

      const docGrad = ctx.createLinearGradient(cardX, cardY, cardX + 120, cardY + 86);
      docGrad.addColorStop(0, "#ffffff");
      docGrad.addColorStop(1, "#f2efe9");
      ctx.fillStyle = docGrad;
      ctx.strokeStyle = "#d6d2cc";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.roundRect(cardX, cardY, 122, 86, 10);
      ctx.fill();
      ctx.stroke();

      // Orange Invoice Header Band & Lines
      ctx.fillStyle = "#fd3706";
      ctx.beginPath();
      ctx.roundRect(cardX + 10, cardY + 10, 44, 10, 5);
      ctx.fill();

      ctx.strokeStyle = "#524e59";
      ctx.lineWidth = 2.2;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(cardX + 12, cardY + 32);
      ctx.lineTo(cardX + 82, cardY + 32);
      ctx.moveTo(cardX + 12, cardY + 44);
      ctx.lineTo(cardX + 68, cardY + 44);
      ctx.moveTo(cardX + 12, cardY + 56);
      ctx.lineTo(cardX + 94, cardY + 56);
      ctx.stroke();

      // Check seal on Invoice
      ctx.fillStyle = "#22c55e";
      ctx.beginPath();
      ctx.arc(cardX + 100, cardY + 24, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(cardX + 95, cardY + 24);
      ctx.lineTo(cardX + 99, cardY + 28);
      ctx.lineTo(cardX + 106, cardY + 20);
      ctx.stroke();

      // Small Orange Roll Emblem Bottom Right of Invoice
      drawTapeRoll3D(cardX + 94, cardY + 70, 12, "#ff7143", "#c92b04");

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
      className="purchase-receiving-canvas"
      aria-label="Animated 3D procurement receiving bay with incoming cartons, tape rolls and purchase order invoice"
    />
  );
}

/** 3D Spot Illustration: Purchase Orders & Tax Invoice */
function PurchaseOrderArt() {
  return (
    <svg className="purchase-kpi-art" viewBox="0 0 84 64" fill="none" aria-hidden="true">
      <rect x="14" y="10" width="40" height="44" rx="7" fill="#ffffff" stroke="#d7d3cd" strokeWidth="1.5" />
      <rect x="21" y="18" width="22" height="5" rx="2.5" fill="#fd3706" />
      <path d="M21 30H46M21 38H40M21 46H34" stroke="#64606b" strokeWidth="2" strokeLinecap="round" />
      <circle cx="58" cy="40" r="14" fill="#232127" />
      <path d="M52.5 40L56.5 44L64 36" stroke="#ff7143" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** 3D Spot Illustration: Incoming Adhesive Tape Rolls & Cartons */
function IncomingTapeReceiptArt() {
  return (
    <svg className="purchase-kpi-art" viewBox="0 0 84 64" fill="none" aria-hidden="true">
      <rect x="10" y="24" width="36" height="28" rx="5" fill="#dfc096" stroke="#b38e5f" strokeWidth="1.4" />
      <rect x="24" y="24" width="8" height="28" fill="#fd3706" />
      <circle cx="56" cy="36" r="17" fill="#fd3706" />
      <circle cx="56" cy="36" r="11.5" stroke="#ffd2c2" strokeOpacity="0.45" strokeWidth="1" />
      <circle cx="56" cy="36" r="7" fill="#e2c297" />
      <circle cx="56" cy="36" r="3.6" fill="#232127" />
    </svg>
  );
}

/** 3D Spot Illustration: Supplier Network & Active Vendors */
function VendorSupplyArt() {
  return (
    <svg className="purchase-kpi-art" viewBox="0 0 84 64" fill="none" aria-hidden="true">
      <rect x="14" y="18" width="54" height="34" rx="8" fill="#ffffff" stroke="#d5d2d9" strokeWidth="1.5" />
      <rect x="14" y="18" width="54" height="10" rx="4" fill="#26242b" />
      <rect x="14" y="26" width="54" height="3" fill="#fd3706" />
      <circle cx="32" cy="40" r="7" fill="#fd3706" />
      <rect x="44" y="35" width="16" height="10" rx="2" fill="#e5c69d" />
    </svg>
  );
}

/** 3D Spot Illustration: Stock Ledger Movement & Rolls */
function StockDispatchArt() {
  return (
    <svg className="purchase-kpi-art" viewBox="0 0 84 64" fill="none" aria-hidden="true">
      <circle cx="32" cy="34" r="16" fill="#f3e7cc" stroke="#cfc09c" strokeWidth="1.4" />
      <circle cx="32" cy="34" r="7" fill="#b79162" />
      <circle cx="54" cy="32" r="16" fill="#fd3706" />
      <circle cx="54" cy="32" r="7" fill="#d9b78a" />
      <circle cx="54" cy="32" r="3.5" fill="#222026" />
    </svg>
  );
}

export function PurchaseHistoryView({
  movements,
  purchases = [],
  products,
  vendors,
  onExportSuccess,
}: PurchaseHistoryViewProps) {
  const [query, setQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState("All transactions");
  const [page, setPage] = useState(1);
  const pageSize = 15;

  const hasLiveReceipts = purchases.length > 0;

  const summary = useMemo(() => {
    let receiptCount = 0;
    let receivedMetres = 0;
    let outgoingMetres = 0;

    if (hasLiveReceipts) {
      receiptCount = purchases.length;
      for (const p of purchases) {
        receivedMetres += Number(p.totalMetres || 0);
      }
      for (const row of movements) {
        const qty = Math.abs(Number.parseFloat(row[3]) || 0);
        if (row[4] !== "Stock receipt") {
          outgoingMetres += qty;
        }
      }
    } else {
      for (const row of movements) {
        const qty = Math.abs(Number.parseFloat(row[3]) || 0);
        if (row[4] === "Stock receipt") {
          receiptCount += 1;
          receivedMetres += qty;
        } else {
          outgoingMetres += qty;
        }
      }
    }

    const activeVendors = vendors.filter((v) => v.status === "Active").length;

    return {
      totalRecords: hasLiveReceipts ? purchases.length : movements.length,
      receiptCount,
      receivedMetres,
      outgoingMetres,
      activeVendors,
      catalogCount: products.length,
    };
  }, [movements, purchases, hasLiveReceipts, vendors, products.length]);

  const displayRows = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (hasLiveReceipts && (typeFilter === "All transactions" || typeFilter === "Stock receipt")) {
      return purchases
        .filter((p) => {
          if (!q) return true;
          const rollsText = p.rollDetails.map((r) => r.rollId).join(" ").toLowerCase();
          return (
            p.productName.toLowerCase().includes(q) ||
            p.sku.toLowerCase().includes(q) ||
            p.vendorName.toLowerCase().includes(q) ||
            p.poNumber.toLowerCase().includes(q) ||
            p.invoiceNumber.toLowerCase().includes(q) ||
            rollsText.includes(q)
          );
        })
        .map((p) => ({
          id: p._id,
          dateLabel: new Date(p.purchaseDate || p.createdAt).toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric",
          }),
          productName: p.productName,
          subMeta: [
            p.vendorName,
            p.poNumber ? `PO: ${p.poNumber}` : "",
            p.invoiceNumber ? `Inv: ${p.invoiceNumber}` : "",
          ]
            .filter(Boolean)
            .join(" · "),
          rollCode: p.rollDetails[0]?.rollId || p.sku,
          qtyText: `+${p.totalMetres} m (${p.quantityRolls} rolls)`,
          isPositive: true,
          badgeLabel: "Stock receipt",
          badgeType: "receipt" as const,
        }));
    }

    return movements
      .filter((row) => {
        const matchQuery =
          !q ||
          row[0].toLowerCase().includes(q) ||
          row[1].toLowerCase().includes(q) ||
          row[2].toLowerCase().includes(q) ||
          row[4].toLowerCase().includes(q);
        const matchType = typeFilter === "All transactions" || row[4] === typeFilter;
        return matchQuery && matchType;
      })
      .map((row, idx) => ({
        id: `${row[2]}-${idx}`,
        dateLabel: row[0],
        productName: row[1],
        subMeta: "",
        rollCode: row[2],
        qtyText: row[3],
        isPositive: row[3].startsWith("+"),
        badgeLabel: row[4],
        badgeType:
          row[4] === "Stock receipt"
            ? ("receipt" as const)
            : row[4] === "Adjustment"
              ? ("adjustment" as const)
              : ("cut" as const),
      }));
  }, [purchases, hasLiveReceipts, movements, query, typeFilter]);

  const totalPages = Math.max(1, Math.ceil(displayRows.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const pagedRows = displayRows.slice(
    (safePage - 1) * pageSize,
    safePage * pageSize
  );

  const handleExportCsv = () => {
    const header = ["Date & time", "Product", "Vendor / PO / Invoice", "Roll ID", "Quantity", "Transaction type"];
    const escapeCell = (val: string) => `"${val.replace(/"/g, '""')}"`;
    const csvLines = [
      header.map(escapeCell).join(","),
      ...displayRows.map((row) =>
        [row.dateLabel, row.productName, row.subMeta || "—", row.rollCode, row.qtyText, row.badgeLabel]
          .map(escapeCell)
          .join(","),
      ),
    ];
    const blob = new Blob([csvLines.join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "motobond-purchase-history.csv";
    link.click();
    URL.revokeObjectURL(url);
    onExportSuccess?.(`Exported ${displayRows.length} purchase records to CSV.`);
  };

  return (
    <div className="purchase-stage">
      {/* Layered Industrial Background */}
      <div className="purchase-bg" aria-hidden="true">
        <div className="purchase-bg-grid" />
        <div className="purchase-bg-hatch" />
        <div className="purchase-bg-glow purchase-bg-glow--tr" />
        <div className="purchase-bg-glow purchase-bg-glow--bl" />
      </div>

      {/* Prominent Heading Header + Receiving 3D Showcase */}
      <div className="purchase-hero-grid">
        <div className="page-intro purchase-page-intro">
          <div className="purchase-intro-copy">
            <span className="purchase-eyebrow">PROCUREMENT &amp; INWARD LEDGER</span>
            <h2>Purchase History</h2>
            <div className="purchase-title-divider" aria-hidden="true" />
            <p>Review purchase orders, vendors and received stock entries.</p>
          </div>
          <div className="purchase-header-actions">
            <button
              type="button"
              className="btn-secondary purchase-export-btn"
              onClick={handleExportCsv}
            >
              <Download size={15} /> Export CSV
            </button>
          </div>
        </div>

        <section
          className="purchase-visual-card"
          aria-label="Warehouse receiving and procurement illustration"
        >
          <div className="purchase-visual-head">
            <div>
              <span>INCOMING RECEIPTS &amp; PO VERIFICATION</span>
              <strong>Warehouse Supply &amp; Tape Receiving Bay</strong>
            </div>
            <span className="purchase-visual-chip">
              <PackageCheck size={13} /> {summary.receiptCount} Receipts
            </span>
          </div>
          <div className="purchase-canvas-box">
            <PurchaseReceivingCanvas />
          </div>
        </section>
      </div>

      {/* Purchase Summary Cards (Soft Orange & Light Grey Palette) */}
      <div className="purchase-kpi-grid" aria-label="Purchase summary metrics">
        <article className="purchase-kpi-card purchase-kpi-card--grey">
          <div className="purchase-kpi-copy">
            <span className="purchase-kpi-label">
              <FileSpreadsheet size={14} /> Purchase &amp; Stock Entries
            </span>
            <strong>{summary.totalRecords}</strong>
            <small>Recorded ledger transactions</small>
          </div>
          <PurchaseOrderArt />
        </article>

        <article className="purchase-kpi-card purchase-kpi-card--orange">
          <div className="purchase-kpi-copy">
            <span className="purchase-kpi-label">
              <ArrowDownLeft size={14} /> Received Roll Volume
            </span>
            <strong>+{summary.receivedMetres.toLocaleString()} m</strong>
            <small>{summary.receiptCount} inward stock receipts</small>
          </div>
          <IncomingTapeReceiptArt />
        </article>

        <article className="purchase-kpi-card purchase-kpi-card--slate">
          <div className="purchase-kpi-copy">
            <span className="purchase-kpi-label">
              <Building2 size={14} /> Approved Vendors
            </span>
            <strong>{summary.activeVendors}</strong>
            <small>{vendors.length} registered suppliers</small>
          </div>
          <VendorSupplyArt />
        </article>

        <article className="purchase-kpi-card purchase-kpi-card--warm">
          <div className="purchase-kpi-copy">
            <span className="purchase-kpi-label">
              <ClipboardCheck size={14} /> Outward / Cut Volume
            </span>
            <strong>{summary.outgoingMetres.toLocaleString()} m</strong>
            <small>Across {summary.catalogCount} catalog SKUs</small>
          </div>
          <StockDispatchArt />
        </article>
      </div>

      {/* Purchase Records Table & Filters */}
      <section className="panel inventory-panel purchase-table-panel">
        <div className="toolbar">
          <label className="search-box">
            <Search size={16} />
            <input
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(1);
              }}
              placeholder="Search product, Roll ID, date or transaction type..."
            />
          </label>
          <label className="select-box">
            <SlidersHorizontal size={15} />
            <select
              value={typeFilter}
              onChange={(e) => {
                setTypeFilter(e.target.value);
                setPage(1);
              }}
            >
              <option value="All transactions">All transactions</option>
              <option value="Stock receipt">Stock receipt</option>
              <option value="Tape cut">Tape cut</option>
              <option value="Adjustment">Adjustment</option>
            </select>
          </label>
          <span>
            {displayRows.length} of {summary.totalRecords} records
          </span>
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Date &amp; time</th>
                <th>Product</th>
                <th>Roll ID</th>
                <th>Quantity</th>
                <th>Transaction type</th>
              </tr>
            </thead>
            <tbody>
              {pagedRows.map((row) => (
                <tr key={row.id}>
                  <td>{row.dateLabel}</td>
                  <td>
                    <strong>{row.productName}</strong>
                    {row.subMeta && <small className="cell-sub">{row.subMeta}</small>}
                  </td>
                  <td>
                    <code className="purchase-roll-code">{row.rollCode}</code>
                  </td>
                  <td className={row.isPositive ? "positive" : ""}>
                    <strong>{row.qtyText}</strong>
                  </td>
                  <td>
                    <span className={`badge badge--${row.badgeType}`}>
                      {row.badgeLabel}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {pagedRows.length === 0 && (
            <div className="empty-state">
              <h3>No matching records</h3>
              <p>Clear search or select "All transactions" to view purchase records.</p>
              <button
                type="button"
                className="btn-secondary"
                onClick={() => {
                  setQuery("");
                  setTypeFilter("All transactions");
                  setPage(1);
                }}
              >
                Reset filters
              </button>
            </div>
          )}

          {displayRows.length > 0 && (
            <div className="pagination">
              <span>
                Showing {(safePage - 1) * pageSize + 1}–
                {Math.min(safePage * pageSize, displayRows.length)} of{" "}
                {displayRows.length} records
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
          )}
        </div>
      </section>
    </div>
  );
}

export default PurchaseHistoryView;
