import { useMemo } from "react";
import type { ReactNode } from "react";
import {
  Boxes,
  PackageCheck,
  QrCode,
  Ruler,
  ScanBarcode,
  Warehouse,
} from "lucide-react";
import type { TapeProduct } from "../data/inventoryDb";
import tapeRollsClusterImg from "../assets/inventory/tape-rolls-cluster.jpg";
import warehouseRacksImg from "../assets/inventory/warehouse-racks.jpg";
import barcodeScannerImg from "../assets/inventory/barcode-scanner.jpg";
import handlingRackImg from "../assets/inventory/handling-rack.jpg";

interface EmployeeInventoryStageProps {
  products: TapeProduct[];
  children: ReactNode;
}

export function EmployeeInventoryStage({
  products,
  children,
}: EmployeeInventoryStageProps) {
  const summary = useMemo(() => {
    let totalRolls = 0;
    let totalMetres = 0;
    let healthyCount = 0;
    const categoryRolls: Record<string, number> = {
      "Double-Sided Tapes": 0,
      "Masking Tapes": 0,
      "Foam Tapes": 0,
      "Specialty Tapes": 0,
    };

    for (const p of products) {
      totalRolls += p.rolls;
      totalMetres += p.metres;
      if (p.status === "Healthy") healthyCount += 1;
      categoryRolls[p.category] = (categoryRolls[p.category] ?? 0) + p.rolls;
    }

    const healthyPct = products.length
      ? Math.round((healthyCount / products.length) * 100)
      : 100;

    return {
      totalSkus: products.length,
      totalRolls,
      totalMetres,
      healthyPct,
      categoryRolls,
    };
  }, [products]);

  const maxCatRolls = Math.max(1, ...Object.values(summary.categoryRolls));

  return (
    <div className="emp-inv-stage emp-inv-stage--rich">
      {/* Multi-layered rich backdrop with geometric shapes, floating 3D tape rolls, racks & rulers */}
      <div className="emp-inv-bg" aria-hidden="true">
        <div className="emp-inv-bg-grid" />
        <div className="emp-inv-bg-hatch" />
        <div className="emp-inv-bg-glow emp-inv-bg-glow--tr" />
        <div className="emp-inv-bg-glow emp-inv-bg-glow--bl" />
        <div className="emp-inv-bg-glow emp-inv-bg-glow--mid" />

        {/* Curved orange industrial ribbons & shapes */}
        <svg className="emp-inv-bg-waves" viewBox="0 0 1440 420" fill="none" preserveAspectRatio="none">
          <path
            d="M-40 320C240 240 460 390 760 280C1060 170 1240 260 1500 180"
            stroke="#fd3706"
            strokeOpacity="0.13"
            strokeWidth="2.5"
          />
          <path
            d="M-40 356C260 278 520 410 820 302C1120 194 1280 284 1500 206"
            stroke="#222026"
            strokeOpacity="0.06"
            strokeWidth="1.5"
            strokeDasharray="8 8"
          />
        </svg>

        {/* Floating 3D-shaded SVG Tape Roll Cluster (Top Right) */}
        <svg className="emp-inv-float-roll emp-inv-float-roll--tr" viewBox="0 0 180 180" fill="none">
          <defs>
            <radialGradient id="invOrangeRollGrad" cx="35%" cy="30%" r="70%">
              <stop offset="0%" stopColor="#ff7446" />
              <stop offset="55%" stopColor="#fd3706" />
              <stop offset="100%" stopColor="#b92300" />
            </radialGradient>
            <radialGradient id="invKraftGrad" cx="40%" cy="40%" r="60%">
              <stop offset="0%" stopColor="#e4c69f" />
              <stop offset="100%" stopColor="#a67c4e" />
            </radialGradient>
          </defs>
          <ellipse cx="94" cy="146" rx="58" ry="12" fill="#222026" fillOpacity="0.09" />
          <circle cx="90" cy="86" r="56" fill="url(#invOrangeRollGrad)" />
          <circle cx="90" cy="86" r="46" stroke="#ffd2c2" strokeOpacity="0.35" strokeWidth="1.2" />
          <circle cx="90" cy="86" r="36" stroke="#ffd2c2" strokeOpacity="0.28" strokeWidth="1" />
          <circle cx="90" cy="86" r="24" fill="url(#invKraftGrad)" />
          <circle cx="90" cy="86" r="16" fill="#faf9f7" stroke="#855e34" strokeWidth="1.5" />
        </svg>

        {/* Floating Mini Silver Foil + Masking Roll Graphic (Left Margin) */}
        <svg className="emp-inv-float-roll emp-inv-float-roll--ml" viewBox="0 0 140 140" fill="none">
          <defs>
            <linearGradient id="invSilverGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#eef2f6" />
              <stop offset="50%" stopColor="#c5cbd4" />
              <stop offset="100%" stopColor="#8a919e" />
            </linearGradient>
          </defs>
          <circle cx="70" cy="70" r="44" fill="url(#invSilverGrad)" fillOpacity="0.65" />
          <circle cx="70" cy="70" r="34" stroke="#ffffff" strokeOpacity="0.5" strokeWidth="1" />
          <circle cx="70" cy="70" r="19" fill="#d9be98" fillOpacity="0.8" />
          <circle cx="70" cy="70" r="11" fill="#f2f1ee" />
        </svg>

        {/* Warehouse Rack & Carton Wireframe Accent */}
        <svg className="emp-inv-art emp-inv-art--rack" viewBox="0 0 260 170" fill="none">
          <rect x="18" y="20" width="224" height="130" rx="12" stroke="#222026" strokeWidth="1.2" strokeOpacity="0.1" />
          <path d="M18 64H242M18 108H242M92 20V150M168 20V150" stroke="#222026" strokeWidth="1" strokeOpacity="0.09" />
          <rect x="30" y="34" width="48" height="22" rx="5" fill="#fd3706" fillOpacity="0.09" />
          <rect x="106" y="76" width="48" height="22" rx="5" fill="#222026" fillOpacity="0.06" />
          <rect x="182" y="118" width="48" height="22" rx="5" fill="#fd3706" fillOpacity="0.1" />
        </svg>
      </div>

      {/* Top Industrial Inventory Visual Showcase Strip */}
      <div className="emp-inv-showcase-grid" aria-label="Inventory operations visual overview">
        <article className="emp-inv-vcard">
          <div className="emp-inv-vcard-media">
            <img
              src={tapeRollsClusterImg}
              alt="Multi-size industrial adhesive tape rolls with stainless steel measurement caliper"
            />
            <span className="emp-inv-vcard-pill">
              <Ruler size={12} /> Multi-Spec Rolls
            </span>
          </div>
          <div className="emp-inv-vcard-body">
            <div className="emp-inv-vcard-head">
              <strong>Roll Sizes &amp; Calibration</strong>
              <span>{summary.totalSkus} SKUs</span>
            </div>
            <div className="emp-inv-ruler-graphic" aria-hidden="true">
              <div className="emp-inv-ruler-ticks" />
              <span className="emp-inv-ruler-marker" />
            </div>
            <small>Width 6 mm – 100 mm · Acrylic, PET, Foam &amp; Foil</small>
          </div>
        </article>

        <article className="emp-inv-vcard">
          <div className="emp-inv-vcard-media">
            <img
              src={warehouseRacksImg}
              alt="Industrial warehouse storage shelves, kraft cartons and mini roller conveyor"
            />
            <span className="emp-inv-vcard-pill">
              <Warehouse size={12} /> Bay Storage
            </span>
          </div>
          <div className="emp-inv-vcard-body">
            <div className="emp-inv-vcard-head">
              <strong>Racks &amp; Material Bins</strong>
              <span>{summary.totalRolls.toLocaleString()} Rolls</span>
            </div>
            <div className="emp-inv-bin-strip" aria-hidden="true">
              <i className="is-filled" />
              <i className="is-filled" />
              <i className="is-filled" />
              <i className="is-active" />
            </div>
            <small>Pallet bays A–D synced across active floor stock</small>
          </div>
        </article>

        <article className="emp-inv-vcard">
          <div className="emp-inv-vcard-media">
            <img
              src={barcodeScannerImg}
              alt="Handheld barcode and QR code scanner scanning an industrial tape carton"
            />
            <div className="emp-inv-scan-laser" aria-hidden="true" />
            <span className="emp-inv-vcard-pill">
              <ScanBarcode size={12} /> QR &amp; Barcode
            </span>
          </div>
          <div className="emp-inv-vcard-body">
            <div className="emp-inv-vcard-head">
              <strong>Batch Scan Tracking</strong>
              <span className="emp-inv-qr-badge">
                <QrCode size={13} /> Verified
              </span>
            </div>
            <div className="emp-inv-barcode-bars" aria-hidden="true">
              <span />
              <span />
              <span />
              <span />
              <span />
              <span />
              <span />
              <span />
            </div>
            <small>Instant roll-ID scan &amp; carton lot traceability</small>
          </div>
        </article>

        <article className="emp-inv-vcard">
          <div className="emp-inv-vcard-media">
            <img
              src={handlingRackImg}
              alt="Industrial material handling spindle cart and tape roll storage rack"
            />
            <span className="emp-inv-vcard-pill">
              <PackageCheck size={12} /> Roll Handling
            </span>
          </div>
          <div className="emp-inv-vcard-body">
            <div className="emp-inv-vcard-head">
              <strong>Linear Stock Meterage</strong>
              <span>{summary.totalMetres.toLocaleString()} m</span>
            </div>
            <div className="emp-inv-health-track" aria-hidden="true">
              <div
                className="emp-inv-health-fill"
                style={{ width: `${summary.healthyPct}%` }}
              />
            </div>
            <small>{summary.healthyPct}% of SKUs above minimum threshold</small>
          </div>
        </article>
      </div>

      {/* Preserved InventoryView (page-intro + search/filter toolbar + 200-SKU table + inspect modal) */}
      {children}

      {/* Bottom Warehouse Conveyor Belt & Category Distribution Graphic Bar */}
      <div className="emp-inv-footer-logistics" aria-label="Warehouse conveyor and category stock visual">
        <div className="emp-inv-conveyor-card">
          <div className="emp-inv-conveyor-head">
            <span className="emp-inv-conveyor-title">
              <Boxes size={15} /> Live Carton &amp; Roll Dispatch Line
            </span>
            <small>Automated packaging &amp; staging flow</small>
          </div>
          <div className="emp-inv-conveyor-scene" aria-hidden="true">
            <div className="emp-inv-conveyor-boxes">
              <div className="emp-inv-box emp-inv-box--carton">
                <span className="emp-inv-box-tape" />
              </div>
              <div className="emp-inv-box emp-inv-box--orange">
                <span className="emp-inv-box-core" />
              </div>
              <div className="emp-inv-box emp-inv-box--carton">
                <span className="emp-inv-box-tape" />
              </div>
              <div className="emp-inv-box emp-inv-box--foam">
                <span className="emp-inv-box-core" />
              </div>
            </div>
            <div className="emp-inv-conveyor-belt">
              <div className="emp-inv-roller-row">
                <i />
                <i />
                <i />
                <i />
                <i />
                <i />
                <i />
                <i />
                <i />
                <i />
                <i />
                <i />
              </div>
            </div>
          </div>
        </div>

        <div className="emp-inv-dist-card">
          <div className="emp-inv-conveyor-head">
            <span className="emp-inv-conveyor-title">Category Roll Allocation</span>
            <small>{summary.totalRolls.toLocaleString()} active rolls</small>
          </div>
          <div className="emp-inv-dist-bars">
            {Object.entries(summary.categoryRolls).map(([cat, count]) => (
              <div className="emp-inv-dist-row" key={cat}>
                <div className="emp-inv-dist-label">
                  <span>{cat}</span>
                  <strong>{count} rolls</strong>
                </div>
                <div className="emp-inv-dist-track">
                  <div
                    className="emp-inv-dist-fill"
                    style={{ width: `${Math.max(8, Math.round((count / maxCatRolls) * 100))}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default EmployeeInventoryStage;
