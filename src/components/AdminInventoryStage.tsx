import { useMemo } from "react";
import type { ReactNode } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  BarChart3,
  Boxes,
  IndianRupee,
  Layers,
  PackageCheck,
  ShieldAlert,
  ShieldCheck,
  Warehouse,
} from "lucide-react";
import type { TapeProduct } from "../data/inventoryDb";
import {
  IsometricSupplyFlowVisual,
  IsometricWarehouseRackCanvas,
} from "./AdminIsometricVisuals";

interface AdminInventoryStageProps {
  products: TapeProduct[];
  children: ReactNode;
}

const CATEGORY_SHORT_LABEL: Record<string, string> = {
  "Double-Sided Tapes": "Double-Sided",
  "Masking Tapes": "Masking",
  "Foam Tapes": "Foam",
  "Specialty Tapes": "Specialty",
};

const BAR_COLORS = ["#fd3706", "#2b2930", "#ff6d3d", "#5c5963"];

export function AdminInventoryStage({
  products,
  children,
}: AdminInventoryStageProps) {
  const stats = useMemo(() => {
    let totalRolls = 0;
    let totalMetres = 0;
    let totalValue = 0;
    let healthy = 0;
    let low = 0;
    let critical = 0;

    const categoryMap: Record<string, { rolls: number; metres: number; skus: number }> = {
      "Double-Sided Tapes": { rolls: 0, metres: 0, skus: 0 },
      "Masking Tapes": { rolls: 0, metres: 0, skus: 0 },
      "Foam Tapes": { rolls: 0, metres: 0, skus: 0 },
      "Specialty Tapes": { rolls: 0, metres: 0, skus: 0 },
    };

    for (const p of products) {
      totalRolls += p.rolls;
      totalMetres += p.metres;
      totalValue += p.metres * p.unitValue;
      if (p.status === "Healthy") healthy += 1;
      else if (p.status === "Low") low += 1;
      else critical += 1;

      if (!categoryMap[p.category]) {
        categoryMap[p.category] = { rolls: 0, metres: 0, skus: 0 };
      }
      categoryMap[p.category].rolls += p.rolls;
      categoryMap[p.category].metres += p.metres;
      categoryMap[p.category].skus += 1;
    }

    const totalSkus = Math.max(1, products.length);
    const healthyPct = Math.round((healthy / totalSkus) * 100);
    const lowPct = Math.round((low / totalSkus) * 100);
    const critPct = Math.max(0, 100 - healthyPct - lowPct);

    // Express bay capacity utilization relative to realistic warehouse capacity target
    const bayUtilization = Math.min(96, Math.max(58, Math.round((totalRolls / 9500) * 100)));

    const chartData = Object.entries(categoryMap).map(([name, val]) => ({
      name: CATEGORY_SHORT_LABEL[name] ?? name,
      rolls: val.rolls,
      metresK: Number((val.metres / 1000).toFixed(1)),
      skus: val.skus,
    }));

    return {
      totalSkus: products.length,
      totalRolls,
      totalMetres,
      totalValueLakhs: (totalValue / 100000).toFixed(1),
      healthy,
      low,
      critical,
      healthyPct,
      lowPct,
      critPct,
      bayUtilization,
      chartData,
    };
  }, [products]);

  return (
    <div className="admin-erp-stage">
      {/* Structured Enterprise Architectural Grid Backdrop (no floating decorative circles) */}
      <div className="admin-erp-bg" aria-hidden="true">
        <div className="admin-erp-bg-grid" />
        <div className="admin-erp-bg-band" />
        <div className="admin-erp-bg-corner-mark" />
      </div>

      {/* Preserved InventoryView (.page-intro maps to grid top-left, .inventory-panel to bottom full width) */}
      {children}

      {/* Top-Right Isometric Warehouse Control Overview Panel */}
      <section
        className="admin-erp-warehouse-panel"
        aria-label="Isometric warehouse rack capacity overview"
      >
        <div className="admin-erp-panel-top">
          <div className="admin-erp-panel-title">
            <span className="admin-erp-tag">WMS LIVE VIEW</span>
            <strong>Isometric Warehouse Overview</strong>
          </div>
          <div className="admin-erp-bay-readout">
            <span>Rack Bay Load</span>
            <strong>{stats.bayUtilization}%</strong>
          </div>
        </div>

        <div className="admin-erp-iso-stage">
          <IsometricWarehouseRackCanvas />
        </div>

        <div className="admin-erp-warehouse-strip">
          <div>
            <Warehouse size={14} />
            <span>Aisles A–D Automated</span>
          </div>
          <div>
            <PackageCheck size={14} />
            <span>{stats.totalRolls.toLocaleString()} Active Rolls</span>
          </div>
          <div>
            <Layers size={14} />
            <span>4 Tape Divisions</span>
          </div>
        </div>
      </section>

      {/* Zone 2: Enterprise Analytics & Material Movement Control Deck */}
      <section
        className="admin-erp-analytics-deck"
        aria-label="Enterprise inventory stock analytics and material flow"
      >
        {/* Left Analytics Matrix: 4 Orange-Grey KPI Tiles + Recharts Category Analytics + Health Meter */}
        <div className="admin-erp-metrics-panel">
          <div className="admin-erp-kpi-row">
            <article className="admin-erp-kpi admin-erp-kpi--slate">
              <div className="admin-erp-kpi-head">
                <span>SKU Coverage</span>
                <Boxes size={15} />
              </div>
              <strong>{stats.totalSkus}</strong>
              <small>Verified industrial tape SKUs</small>
            </article>

            <article className="admin-erp-kpi admin-erp-kpi--orange">
              <div className="admin-erp-kpi-head">
                <span>Physical Rolls</span>
                <Layers size={15} />
              </div>
              <strong>{stats.totalRolls.toLocaleString()}</strong>
              <small>Indexed across warehouse racks</small>
            </article>

            <article className="admin-erp-kpi admin-erp-kpi--stone">
              <div className="admin-erp-kpi-head">
                <span>Linear Stock</span>
                <BarChart3 size={15} />
              </div>
              <strong>{stats.totalMetres.toLocaleString()} m</strong>
              <small>Ready for converting &amp; orders</small>
            </article>

            <article className="admin-erp-kpi admin-erp-kpi--charcoal">
              <div className="admin-erp-kpi-head">
                <span>Asset Valuation</span>
                <IndianRupee size={15} />
              </div>
              <strong>₹{stats.totalValueLakhs}L</strong>
              <small>Live warehouse stock worth</small>
            </article>
          </div>

          <div className="admin-erp-chart-box">
            <div className="admin-erp-subhead">
              <div>
                <strong>Inventory Distribution by Division</strong>
                <small>Active rolls across core Motobond tape categories</small>
              </div>
              <div className="admin-erp-health-badges">
                <span className="is-ok">
                  <ShieldCheck size={12} /> {stats.healthy} Healthy
                </span>
                <span className="is-warn">
                  <ShieldAlert size={12} /> {stats.low + stats.critical} Attention
                </span>
              </div>
            </div>

            <div className="admin-erp-recharts-wrap">
              <ResponsiveContainer width="100%" height={152}>
                <BarChart
                  data={stats.chartData}
                  margin={{ top: 8, right: 12, left: -12, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(34,32,38,0.08)" vertical={false} />
                  <XAxis
                    dataKey="name"
                    tick={{ fill: "#3c3941", fontSize: 11, fontWeight: 600 }}
                    axisLine={{ stroke: "rgba(34,32,38,0.14)" }}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fill: "#6a6670", fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    cursor={{ fill: "rgba(253, 55, 6, 0.06)" }}
                    contentStyle={{
                      backgroundColor: "#ffffff",
                      border: "1px solid #dfdde2",
                      borderRadius: "10px",
                      fontSize: "12px",
                      boxShadow: "0 10px 24px -12px rgba(24,22,28,0.22)",
                    }}
                  />
                  <Bar dataKey="rolls" name="Active Rolls" radius={[8, 8, 2, 2]} maxBarSize={44}>
                    {stats.chartData.map((entry, idx) => (
                      <Cell key={entry.name} fill={BAR_COLORS[idx % BAR_COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="admin-erp-threshold-bar" aria-label="Stock threshold breakdown">
              <div className="admin-erp-threshold-track">
                <span className="seg-ok" style={{ width: `${stats.healthyPct}%` }} />
                <span className="seg-low" style={{ width: `${stats.lowPct}%` }} />
                <span className="seg-crit" style={{ width: `${stats.critPct}%` }} />
              </div>
              <div className="admin-erp-threshold-legend">
                <span>Healthy ({stats.healthyPct}%)</span>
                <span>Low Threshold ({stats.lowPct}%)</span>
                <span>Critical ({stats.critPct}%)</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Supply Chain & Optical Identification Panel */}
        <div className="admin-erp-flow-panel">
          <div className="admin-erp-subhead">
            <div>
              <strong>Supply Flow &amp; Optical Verification</strong>
              <small>Incoming goods, barcode audit &amp; outbound staging</small>
            </div>
            <span className="admin-erp-live-chip">ACTIVE GATE</span>
          </div>

          <IsometricSupplyFlowVisual />

          <div className="admin-erp-spool-tracker">
            <div className="admin-erp-spool-icon" aria-hidden="true">
              <span className="spool-ring" />
              <span className="spool-core" />
            </div>
            <div className="admin-erp-spool-copy">
              <strong>Continuous Roll Ledger Sync</strong>
              <span>Every inward receipt &amp; cut transaction updates SKU balances automatically.</span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export default AdminInventoryStage;

