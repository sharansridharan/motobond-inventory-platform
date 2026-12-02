import { useEffect, useRef } from "react";
import { ArrowDownLeft, ArrowUpRight, QrCode, ScanLine } from "lucide-react";

/**
 * Real-time isometric 3D canvas illustrating multi-tier warehouse steel racks,
 * sorted adhesive tape roll pallets, and an animated vertical lift shuttle.
 */
export function IsometricWarehouseRackCanvas() {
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

    // Isometric projection helper (X right-down, Y left-down, Z vertical up)
    const iso = (x: number, y: number, z: number): [number, number] => {
      const ix = (x - y) * 0.866;
      const iy = (x + y) * 0.44 - z;
      return [ix, iy];
    };

    const drawIsoBox = (
      x: number,
      y: number,
      z: number,
      dx: number,
      dy: number,
      dz: number,
      topCol: string,
      leftCol: string,
      rightCol: string,
      strokeCol?: string
    ) => {
      const p000 = iso(x, y, z);
      const p100 = iso(x + dx, y, z);
      const p010 = iso(x, y + dy, z);
      const p110 = iso(x + dx, y + dy, z);
      const p001 = iso(x, y, z + dz);
      const p101 = iso(x + dx, y, z + dz);
      const p011 = iso(x, y + dy, z + dz);
      const p111 = iso(x + dx, y + dy, z + dz);

      // Top face
      ctx.beginPath();
      ctx.moveTo(...p001);
      ctx.lineTo(...p101);
      ctx.lineTo(...p111);
      ctx.lineTo(...p011);
      ctx.closePath();
      ctx.fillStyle = topCol;
      ctx.fill();
      if (strokeCol) {
        ctx.strokeStyle = strokeCol;
        ctx.lineWidth = 0.8;
        ctx.stroke();
      }

      // Left-front face (+y)
      ctx.beginPath();
      ctx.moveTo(...p010);
      ctx.lineTo(...p110);
      ctx.lineTo(...p111);
      ctx.lineTo(...p011);
      ctx.closePath();
      ctx.fillStyle = leftCol;
      ctx.fill();
      if (strokeCol) ctx.stroke();

      // Right-front face (+x)
      ctx.beginPath();
      ctx.moveTo(...p100);
      ctx.lineTo(...p110);
      ctx.lineTo(...p111);
      ctx.lineTo(...p101);
      ctx.closePath();
      ctx.fillStyle = rightCol;
      ctx.fill();
      if (strokeCol) ctx.stroke();

      void p000;
    };

    const drawIsoTapeSpool = (
      x: number,
      y: number,
      z: number,
      radius: number,
      height: number,
      outerTop: string,
      outerSide: string
    ) => {
      const [bx, by] = iso(x, y, z);
      const [tx, ty] = iso(x, y, z + height);
      const rx = radius;
      const ry = radius * 0.52;

      // Cylinder body
      ctx.beginPath();
      ctx.ellipse(bx, by, rx, ry, 0, 0, Math.PI);
      ctx.lineTo(tx - rx, ty);
      ctx.ellipse(tx, ty, rx, ry, 0, Math.PI, 0, true);
      ctx.closePath();
      ctx.fillStyle = outerSide;
      ctx.fill();

      // Top face
      ctx.beginPath();
      ctx.ellipse(tx, ty, rx, ry, 0, 0, Math.PI * 2);
      ctx.fillStyle = outerTop;
      ctx.fill();

      // Kraft core
      ctx.beginPath();
      ctx.ellipse(tx, ty, rx * 0.44, ry * 0.44, 0, 0, Math.PI * 2);
      ctx.fillStyle = "#c9a477";
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(tx, ty, rx * 0.25, ry * 0.25, 0, 0, Math.PI * 2);
      ctx.fillStyle = "#2b2930";
      ctx.fill();
    };

    const drawRackBay = (originX: number, originY: number, pulseFactor: number) => {
      const bayW = 36;
      const bayD = 28;
      const tiers = [8, 42, 76];

      // Floor pallet shadow
      const [s0x, s0y] = iso(originX - 4, originY - 4, 0);
      const [s1x, s1y] = iso(originX + bayW * 3 + 6, originY - 4, 0);
      const [s2x, s2y] = iso(originX + bayW * 3 + 6, originY + bayD + 6, 0);
      const [s3x, s3y] = iso(originX - 4, originY + bayD + 6, 0);
      ctx.beginPath();
      ctx.moveTo(s0x, s0y);
      ctx.lineTo(s1x, s1y);
      ctx.lineTo(s2x, s2y);
      ctx.lineTo(s3x, s3y);
      ctx.closePath();
      ctx.fillStyle = "rgba(24, 23, 27, 0.08)";
      ctx.fill();

      // Rear steel posts
      for (let b = 0; b <= 3; b++) {
        drawIsoBox(originX + b * bayW, originY, 0, 3.2, 3.2, 108, "#565a66", "#3b3e47", "#2c2e35");
      }

      // Render tiers bottom-to-top
      for (let t = 0; t < tiers.length; t++) {
        const z = tiers[t];
        // Horizontal shelf deck
        drawIsoBox(
          originX,
          originY,
          z,
          bayW * 3 + 3,
          bayD,
          3.4,
          "#d9d7d3",
          "#b8b5b0",
          "#9c9994",
          "rgba(34,32,38,0.12)"
        );
        // Orange front shelf safety beam
        drawIsoBox(
          originX,
          originY + bayD - 1.5,
          z - 1.5,
          bayW * 3 + 3,
          2,
          3.4,
          "#ff6a3d",
          "#fd3706",
          "#c72902"
        );

        // Stocked items in each of the 3 bays on this tier
        for (let b = 0; b < 3; b++) {
          const bx = originX + b * bayW + 6;
          const by = originY + 5;
          const pz = z + 3.4;

          if ((b + t) % 3 === 0) {
            // Orange double-sided tape roll stack
            drawIsoBox(bx, by, pz, 24, 18, 2.5, "#dfc49f", "#bfa077", "#9f8059");
            drawIsoTapeSpool(bx + 7, by + 9, pz + 2.5, 6.2, 11, "#ff683b", "#d92b02");
            drawIsoTapeSpool(bx + 18, by + 9, pz + 2.5, 6.2, 14, "#ff784f", "#fd3706");
          } else if ((b + t) % 3 === 1) {
            // Sealed carton + cream masking rolls
            drawIsoBox(bx, by, pz, 13, 16, 17, "#d8b990", "#be9b6e", "#9d7d54", "rgba(34,32,38,0.12)");
            drawIsoBox(bx + 5, by, pz + 17, 3, 16, 0.5, "#fd3706", "#fd3706", "#c92b04");
            drawIsoTapeSpool(bx + 20, by + 9, pz, 5.8, 12, "#f2e7cb", "#cfc09f");
          } else {
            // Silver foil & charcoal foam rolls
            drawIsoTapeSpool(bx + 7, by + 9, pz, 6, 13, "#e4e8ee", "#9da4b0");
            drawIsoTapeSpool(bx + 19, by + 9, pz, 6, 12, "#3c3f48", "#202227");
          }
        }
      }

      // Front steel uprights (drawn after items for clean 3D occlusion)
      for (let b = 0; b <= 3; b++) {
        drawIsoBox(
          originX + b * bayW,
          originY + bayD - 2.5,
          0,
          3.2,
          3.2,
          108,
          "#666b78",
          "#454954",
          "#30333b"
        );
      }

      // Active bay locator indicator dot
      const [indX, indY] = iso(originX + bayW * 1.5, originY + bayD + 1, tiers[1] + 1);
      ctx.beginPath();
      ctx.arc(indX, indY, 3.2 + pulseFactor * 1.2, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(253, 55, 6, ${0.65 + pulseFactor * 0.35})`;
      ctx.fill();
    };

    const render = (now: number) => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const cssW = Math.max(280, canvas.clientWidth);
      const cssH = Math.max(190, canvas.clientHeight);
      const w = Math.floor(cssW * dpr);
      const h = Math.floor(cssH * dpr);
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, cssW, cssH);

      const scale = Math.min(cssW / 320, cssH / 195);
      ctx.translate(cssW * 0.5, cssH * 0.72);
      ctx.scale(scale, scale);

      const t = prefersReducedMotion ? 1.4 : (now - startTime) * 0.001;
      const pulse = 0.5 + 0.5 * Math.sin(t * 2.8);

      // Floor slab tile grid
      drawIsoBox(-95, -55, -3, 190, 120, 3, "#efede8", "#dbd8d1", "#cac7bf");
      ctx.strokeStyle = "rgba(34, 32, 38, 0.06)";
      ctx.lineWidth = 0.8;
      for (let gx = -95; gx <= 95; gx += 24) {
        const [a, b] = iso(gx, -55, 0);
        const [c, d] = iso(gx, 65, 0);
        ctx.beginPath();
        ctx.moveTo(a, b);
        ctx.lineTo(c, d);
        ctx.stroke();
      }
      for (let gy = -55; gy <= 65; gy += 24) {
        const [a, b] = iso(-95, gy, 0);
        const [c, d] = iso(95, gy, 0);
        ctx.beginPath();
        ctx.moveTo(a, b);
        ctx.lineTo(c, d);
        ctx.stroke();
      }

      // Rear warehouse rack unit
      drawRackBay(-64, -46, pulse);

      // Animated Automated Retrieval Shuttle gliding along front aisle rail
      const railX = Math.sin(t * 0.85) * 44 - 16;
      const liftZ = 14 + (0.5 + 0.5 * Math.cos(t * 1.15)) * 48;

      // Floor guide track
      drawIsoBox(-70, 6, 0, 145, 7, 1.5, "#595d68", "#3d4048", "#2d2f36");
      // Vertical mast on shuttle
      drawIsoBox(railX, 6, 1.5, 16, 14, 4, "#363942", "#22242a", "#17181d");
      drawIsoBox(railX + 6, 10, 5.5, 4, 4, 88, "#7f8594", "#5b606d", "#434752");
      // Moving lift fork carrying an orange tape pallet
      drawIsoBox(railX + 1, 7, liftZ, 18, 16, 3, "#ff683b", "#fd3706", "#c42902");
      drawIsoTapeSpool(railX + 10, 15, liftZ + 3, 6.2, 11, "#ff764a", "#fd3706");

      // Front foreground pallet stack (outgoing staging right)
      drawIsoBox(48, 22, 0, 26, 20, 3, "#d6b890", "#b6956c", "#997a54");
      drawIsoBox(50, 24, 3, 22, 16, 15, "#e6c9a2", "#c7a77d", "#a68760", "rgba(34,32,38,0.12)");
      drawIsoBox(57, 24, 18, 5, 16, 0.6, "#fd3706", "#fd3706", "#c92b04");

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
      className="admin-erp-iso-canvas"
      aria-label="Isometric 3D multi-tier warehouse inventory rack and automated shuttle animation"
    />
  );
}

/**
 * Isometric 3D Supply Chain & Material Movement Flow:
 * Incoming Jumbo Stock -> Barcode & QR Optical Arch -> Outgoing Dispatch.
 */
export function IsometricSupplyFlowVisual() {
  return (
    <div className="admin-erp-flow-visual">
      <svg
        className="admin-erp-flow-svg"
        viewBox="0 0 460 190"
        fill="none"
        aria-label="Isometric supply chain movement from incoming stock through barcode scan gate to outgoing dispatch"
      >
        <defs>
          <linearGradient id="erpFloorGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#eceae5" />
            <stop offset="100%" stopColor="#dedbd4" />
          </linearGradient>
          <linearGradient id="erpGateGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#353740" />
            <stop offset="100%" stopColor="#1b1c22" />
          </linearGradient>
          <linearGradient id="erpLaserGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#fd3706" stopOpacity="0.65" />
            <stop offset="100%" stopColor="#fd3706" stopOpacity="0.05" />
          </linearGradient>
        </defs>

        {/* Isometric Track Platform */}
        <path
          d="M28 134L228 62L432 136L232 184L28 134Z"
          fill="url(#erpFloorGrad)"
          stroke="#cbc8c0"
          strokeWidth="1.2"
        />

        {/* Animated Dashed Guide Line */}
        <path
          className="erp-flow-path-line"
          d="M78 126L230 100L376 138"
          stroke="#fd3706"
          strokeWidth="2.5"
          strokeDasharray="6 6"
          strokeLinecap="round"
        />

        {/* Left Zone: Incoming Jumbo Roll & Pallet */}
        <g transform="translate(52, 82)">
          <path d="M0 44L38 30L74 44L36 58Z" fill="#d9be98" stroke="#a6865d" strokeWidth="1" />
          <ellipse cx="26" cy="24" rx="18" ry="9" fill="#ff7345" />
          <path d="M8 24V40C8 45 16 49 26 49C36 49 44 45 44 40V24Z" fill="#fd3706" />
          <ellipse cx="26" cy="24" rx="18" ry="9" fill="#ff7446" />
          <ellipse cx="26" cy="24" rx="8" ry="4" fill="#c7a274" />
          <ellipse cx="26" cy="24" rx="4.5" ry="2.2" fill="#232127" />
        </g>

        {/* Center Zone: Charcoal Barcode & QR Scan Gate Arch */}
        <g transform="translate(184, 24)">
          <path d="M8 86V30L46 16L84 30V86H72V38L46 28L20 38V86H8Z" fill="url(#erpGateGrad)" />
          <path d="M22 38L46 28L70 38V74L46 84L22 74Z" fill="url(#erpLaserGrad)" className="erp-laser-curtain" />
          <rect x="40" y="10" width="12" height="5" rx="2.5" fill="#fd3706" />
          {/* Moving Pallet inside scan zone */}
          <path d="M30 66L48 59L66 66L48 73Z" fill="#e6c89f" />
          <path d="M30 66V79L48 86V73Z" fill="#c29d6d" />
          <path d="M66 66V79L48 86V73Z" fill="#9e7c51" />
          <path d="M40 62L57 69" stroke="#fd3706" strokeWidth="3" />
        </g>

        {/* Right Zone: Outgoing Sealed Boxes Stack */}
        <g transform="translate(332, 86)">
          <path d="M0 36L28 25L56 36L28 47Z" fill="#e4c59c" stroke="#ab885d" strokeWidth="0.8" />
          <path d="M0 36V56L28 67V47Z" fill="#c29f72" />
          <path d="M56 36V56L28 67V47Z" fill="#9c7b52" />
          <path d="M14 31L42 42" stroke="#fd3706" strokeWidth="3.2" />

          {/* Stacked Charcoal & Silver Tape Rolls */}
          <ellipse cx="58" cy="40" rx="14" ry="7" fill="#3a3c45" />
          <path d="M44 40V52C44 56 50 59 58 59C66 59 72 56 72 52V40Z" fill="#23242a" />
          <ellipse cx="58" cy="40" rx="14" ry="7" fill="#4f525e" />
          <ellipse cx="58" cy="40" rx="6" ry="3" fill="#d9be98" />
        </g>
      </svg>

      <div className="admin-erp-flow-stages">
        <div className="admin-erp-flow-node">
          <span className="admin-erp-node-icon is-in">
            <ArrowDownLeft size={14} />
          </span>
          <div>
            <strong>Incoming Stock</strong>
            <small>Jumbo &amp; slit reels</small>
          </div>
        </div>
        <div className="admin-erp-flow-node is-center">
          <span className="admin-erp-node-icon is-scan">
            <ScanLine size={14} />
          </span>
          <div>
            <strong>Barcode Gate</strong>
            <small>
              <QrCode size={11} /> SKU &amp; batch check
            </small>
          </div>
        </div>
        <div className="admin-erp-flow-node">
          <span className="admin-erp-node-icon is-out">
            <ArrowUpRight size={14} />
          </span>
          <div>
            <strong>Outgoing Dispatch</strong>
            <small>Sealed bay orders</small>
          </div>
        </div>
      </div>
    </div>
  );
}
