import { useEffect, useRef } from "react";

/**
 * Animated 3D-shaded HTML5 Canvas scene showing an arriving industrial supply delivery truck,
 * supplier warehouse loading bay stocked with orange tape rolls and kraft cartons,
 * and animated supplier network links.
 */
export function VendorLogisticsCanvas() {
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

    const drawTapeSpool3D = (
      x: number,
      y: number,
      r: number,
      colorOuter: string,
      colorSide: string
    ) => {
      ctx.save();
      // Shadow
      ctx.fillStyle = "rgba(24, 23, 27, 0.14)";
      ctx.beginPath();
      ctx.ellipse(x + 2, y + r * 0.42 + 4, r, r * 0.36, 0, 0, Math.PI * 2);
      ctx.fill();

      // Side height
      ctx.fillStyle = colorSide;
      ctx.beginPath();
      ctx.ellipse(x, y + 6, r, r * 0.42, 0, 0, Math.PI);
      ctx.lineTo(x - r, y);
      ctx.ellipse(x, y, r, r * 0.42, 0, Math.PI, 0, true);
      ctx.closePath();
      ctx.fill();

      // Top face
      ctx.fillStyle = colorOuter;
      ctx.beginPath();
      ctx.ellipse(x, y, r, r * 0.42, 0, 0, Math.PI * 2);
      ctx.fill();

      // Kraft core
      ctx.fillStyle = "#d4b082";
      ctx.beginPath();
      ctx.ellipse(x, y, r * 0.45, r * 0.19, 0, 0, Math.PI * 2);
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

      const scale = Math.min(cssW / 440, cssH / 172);
      const ox = (cssW - 440 * scale) / 2;
      const oy = (cssH - 172 * scale) / 2;
      ctx.translate(ox, oy);
      ctx.scale(scale, scale);

      const t = prefersReducedMotion ? 1.5 : (now - startTime) * 0.001;

      // Ground Road & Warehouse Apron Slab
      const groundGrad = ctx.createLinearGradient(0, 118, 0, 170);
      groundGrad.addColorStop(0, "#e6e3dd");
      groundGrad.addColorStop(1, "#d7d3cc");
      ctx.fillStyle = groundGrad;
      ctx.beginPath();
      ctx.roundRect(14, 120, 412, 42, 10);
      ctx.fill();

      // Road lane markings moving slightly under truck path
      ctx.strokeStyle = "rgba(34, 32, 38, 0.16)";
      ctx.lineWidth = 2;
      ctx.setLineDash([12, 10]);
      ctx.lineDashOffset = -(t * 28);
      ctx.beginPath();
      ctx.moveTo(28, 146);
      ctx.lineTo(270, 146);
      ctx.stroke();
      ctx.setLineDash([]);

      // Supplier Hub Node on Far Left
      const hubX = 48;
      const hubY = 58;
      ctx.fillStyle = "rgba(253, 55, 6, 0.08)";
      ctx.beginPath();
      ctx.arc(hubX, hubY, 28 + Math.sin(t * 2.5) * 2.5, 0, Math.PI * 2);
      ctx.fill();

      const hubGrad = ctx.createLinearGradient(hubX - 18, hubY - 18, hubX + 18, hubY + 18);
      hubGrad.addColorStop(0, "#ffffff");
      hubGrad.addColorStop(1, "#ebe8e2");
      ctx.fillStyle = hubGrad;
      ctx.strokeStyle = "#fd3706";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(hubX - 20, hubY - 20, 40, 40, 11);
      ctx.fill();
      ctx.stroke();

      // Mini stylized network icon inside hub
      ctx.fillStyle = "#fd3706";
      ctx.beginPath();
      ctx.arc(hubX, hubY - 5, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#222026";
      ctx.beginPath();
      ctx.roundRect(hubX - 9, hubY + 2, 18, 9, 4.5);
      ctx.fill();

      // Vendor Warehouse Loading Bay Building on Right
      const whX = 296;
      const whY = 30;

      // Shadow under warehouse
      ctx.fillStyle = "rgba(24, 23, 27, 0.12)";
      ctx.beginPath();
      ctx.roundRect(whX + 4, whY + 96, 124, 14, 6);
      ctx.fill();

      // Building main body
      const wallGrad = ctx.createLinearGradient(whX, whY, whX + 120, whY + 100);
      wallGrad.addColorStop(0, "#f9f8f5");
      wallGrad.addColorStop(1, "#dfdcd5");
      ctx.fillStyle = wallGrad;
      ctx.strokeStyle = "#b8b4ac";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.roundRect(whX, whY + 14, 122, 86, 8);
      ctx.fill();
      ctx.stroke();

      // Roof overhang with Motobond orange fascia stripe
      ctx.fillStyle = "#26242b";
      ctx.beginPath();
      ctx.roundRect(whX - 6, whY + 6, 134, 14, 5);
      ctx.fill();
      ctx.fillStyle = "#fd3706";
      ctx.fillRect(whX - 4, whY + 17, 130, 4);

      // Open loading bay door revealing storage racks
      ctx.fillStyle = "#2c2a31";
      ctx.beginPath();
      ctx.roundRect(whX + 14, whY + 38, 66, 62, 4);
      ctx.fill();

      // Storage shelf crossbars & stocked tape pallets inside bay
      ctx.fillStyle = "#56535d";
      ctx.fillRect(whX + 16, whY + 66, 62, 3);
      drawTapeSpool3D(whX + 32, whY + 56, 9.5, "#ff7143", "#d42b02");
      drawTapeSpool3D(whX + 56, whY + 56, 9.5, "#f3e8cc", "#c7b895");

      // Kraft carton on lower shelf
      ctx.fillStyle = "#d4b082";
      ctx.fillRect(whX + 22, whY + 78, 22, 18);
      ctx.fillStyle = "#fd3706";
      ctx.fillRect(whX + 31, whY + 78, 4, 18);
      drawTapeSpool3D(whX + 60, whY + 86, 10, "#ff7143", "#d42b02");

      // Side rack cartons outside dock
      ctx.fillStyle = "#e3c49b";
      ctx.fillRect(whX + 90, whY + 70, 22, 26);
      ctx.strokeStyle = "#a8875d";
      ctx.strokeRect(whX + 90, whY + 70, 22, 26);
      ctx.fillStyle = "#fd3706";
      ctx.fillRect(whX + 99, whY + 70, 4, 26);

      // Animated Supply Connection Curve from Supplier Hub to Warehouse Dock
      ctx.save();
      ctx.strokeStyle = "#fd3706";
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 6]);
      ctx.lineDashOffset = -(t * 22);
      ctx.beginPath();
      ctx.moveTo(hubX + 22, hubY - 4);
      ctx.quadraticCurveTo(185, 10, whX + 8, whY + 34);
      ctx.stroke();
      ctx.restore();

      // Animated 3D-shaded Delivery Truck gliding smoothly along apron
      const truckShift = Math.sin(t * 0.9) * 18;
      const tx = 132 + truckShift;
      const ty = 78;

      // Truck ground shadow
      ctx.fillStyle = "rgba(24, 23, 27, 0.18)";
      ctx.beginPath();
      ctx.ellipse(tx + 68, ty + 55, 68, 7, 0, 0, Math.PI * 2);
      ctx.fill();

      // Cargo trailer body
      const trailerGrad = ctx.createLinearGradient(tx, ty, tx, ty + 46);
      trailerGrad.addColorStop(0, "#ffffff");
      trailerGrad.addColorStop(0.65, "#efede9");
      trailerGrad.addColorStop(1, "#d8d5ce");
      ctx.fillStyle = trailerGrad;
      ctx.strokeStyle = "#b5b1a8";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.roundRect(tx, ty, 92, 44, 6);
      ctx.fill();
      ctx.stroke();

      // Orange diagonal brand stripe & tape roll emblem on cargo trailer
      ctx.fillStyle = "#fd3706";
      ctx.fillRect(tx + 1, ty + 29, 90, 6);
      drawTapeSpool3D(tx + 24, ty + 14, 9, "#ff7143", "#c92b04");

      // Truck chassis rail
      ctx.fillStyle = "#26242b";
      ctx.fillRect(tx + 4, ty + 42, 124, 6);

      // Cab body (Motobond charcoal + orange visor)
      const cabGrad = ctx.createLinearGradient(tx + 95, ty + 10, tx + 132, ty + 44);
      cabGrad.addColorStop(0, "#3a3842");
      cabGrad.addColorStop(1, "#1e1d23");
      ctx.fillStyle = cabGrad;
      ctx.beginPath();
      ctx.moveTo(tx + 95, ty + 44);
      ctx.lineTo(tx + 95, ty + 12);
      ctx.lineTo(tx + 118, ty + 12);
      ctx.lineTo(tx + 132, ty + 26);
      ctx.lineTo(tx + 132, ty + 44);
      ctx.closePath();
      ctx.fill();

      // Windshield
      ctx.fillStyle = "#cfe2f3";
      ctx.beginPath();
      ctx.moveTo(tx + 103, ty + 16);
      ctx.lineTo(tx + 116, ty + 16);
      ctx.lineTo(tx + 126, ty + 27);
      ctx.lineTo(tx + 103, ty + 27);
      ctx.closePath();
      ctx.fill();

      // Cab orange stripe & headlight
      ctx.fillStyle = "#fd3706";
      ctx.fillRect(tx + 95, ty + 32, 37, 4);
      ctx.fillStyle = "#ffae42";
      ctx.fillRect(tx + 129, ty + 36, 4, 5);

      // Spinning Wheels
      const drawWheel = (wx: number, wy: number) => {
        ctx.save();
        ctx.translate(wx, wy);
        ctx.fillStyle = "#19181c";
        ctx.beginPath();
        ctx.arc(0, 0, 10, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#c8cbd4";
        ctx.beginPath();
        ctx.arc(0, 0, 5.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.rotate(t * 4);
        ctx.strokeStyle = "#fd3706";
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(-3.5, 0);
        ctx.lineTo(3.5, 0);
        ctx.stroke();
        ctx.restore();
      };
      drawWheel(tx + 22, ty + 49);
      drawWheel(tx + 72, ty + 49);
      drawWheel(tx + 116, ty + 49);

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
      className="vendors-logistics-canvas"
      aria-label="Animated 3D logistics truck arriving at supplier warehouse loading bay"
    />
  );
}

/** 3D Network Node & Partnership Art for Total Vendors KPI */
export function TotalVendorsNetworkArt() {
  return (
    <svg className="vendors-kpi-art" viewBox="0 0 88 64" fill="none" aria-hidden="true">
      <path d="M22 32L44 18L66 32L44 48Z" stroke="#fd3706" strokeOpacity="0.35" strokeWidth="1.6" />
      <circle cx="44" cy="18" r="8" fill="#fd3706" />
      <circle cx="22" cy="32" r="7" fill="#2b2930" />
      <circle cx="66" cy="32" r="7" fill="#5e5a66" />
      <circle cx="44" cy="48" r="8" fill="#ff794b" />
      <circle cx="44" cy="18" r="3" fill="#ffffff" />
      <circle cx="44" cy="48" r="3" fill="#ffffff" />
    </svg>
  );
}

/** Green Verified Supplier & Warehouse Dispatch Illustration for Active Suppliers Card */
export function ActiveSupplierArt() {
  return (
    <svg className="vendors-kpi-art" viewBox="0 0 88 64" fill="none" aria-hidden="true">
      <rect x="14" y="20" width="44" height="32" rx="7" fill="#dcfce7" stroke="#16a34a" strokeWidth="1.6" />
      <path d="M14 29H58" stroke="#16a34a" strokeWidth="1.4" />
      <circle cx="31" cy="40" r="7" fill="#15803d" />
      <circle cx="31" cy="40" r="2.6" fill="#ffffff" />
      <circle cx="62" cy="22" r="13" fill="#16a34a" />
      <path
        d="M56.5 22L60.2 25.7L67.8 18.2"
        stroke="#ffffff"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Red Paused / Locked Supplier Contract Illustration for Inactive Suppliers Card */
export function InactiveSupplierArt() {
  return (
    <svg className="vendors-kpi-art" viewBox="0 0 88 64" fill="none" aria-hidden="true">
      <rect x="14" y="20" width="44" height="32" rx="7" fill="#fee2e2" stroke="#dc2626" strokeWidth="1.6" />
      <path d="M14 29H58" stroke="#dc2626" strokeWidth="1.4" />
      <rect x="24" y="36" width="24" height="8" rx="4" fill="#ef4444" fillOpacity="0.25" />
      <circle cx="62" cy="22" r="13" fill="#dc2626" />
      <rect x="57" y="16" width="3.5" height="12" rx="1.5" fill="#ffffff" />
      <rect x="63.5" y="16" width="3.5" height="12" rx="1.5" fill="#ffffff" />
    </svg>
  );
}

/** Procurement PO & Tape Roll Coupling Illustration for Linked Products Card */
export function ProcurementLinkArt() {
  return (
    <svg className="vendors-kpi-art" viewBox="0 0 88 64" fill="none" aria-hidden="true">
      <rect x="14" y="14" width="34" height="40" rx="6" fill="#ffffff" stroke="#d5cfc6" strokeWidth="1.5" />
      <path d="M21 24H41M21 32H37M21 40H33" stroke="#7d7885" strokeWidth="2" strokeLinecap="round" />
      <circle cx="58" cy="36" r="18" fill="#fd3706" />
      <circle cx="58" cy="36" r="12.5" stroke="#ffd2c2" strokeOpacity="0.4" strokeWidth="1" />
      <circle cx="58" cy="36" r="7.5" fill="#d9b78a" />
      <circle cx="58" cy="36" r="4" fill="#222026" />
    </svg>
  );
}

/** Supplier Registration & Partnership Contract 3D Spot Art */
export function PartnershipContractArt() {
  return (
    <svg className="vendors-spot-svg" viewBox="0 0 72 64" fill="none" aria-hidden="true">
      <rect x="10" y="10" width="36" height="44" rx="7" fill="#ffffff" stroke="#d6d2cc" strokeWidth="1.5" />
      <path d="M18 22H38M18 30H34M18 38H28" stroke="#222026" strokeOpacity="0.45" strokeWidth="2" strokeLinecap="round" />
      <circle cx="48" cy="40" r="15" fill="#fd3706" />
      <path d="M42 40L46 44L54 35" stroke="#ffffff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** Vendor Communication & Contact Hub 3D Spot Art */
export function ContactHubArt() {
  return (
    <svg className="vendors-spot-svg" viewBox="0 0 72 64" fill="none" aria-hidden="true">
      <rect x="10" y="14" width="52" height="36" rx="9" fill="#232128" />
      <circle cx="26" cy="32" r="8" fill="#fd3706" />
      <circle cx="26" cy="29.5" r="2.8" fill="#ffffff" />
      <path d="M20.5 36.5C21.8 34.3 29.8 34.3 31.5 36.5" stroke="#ffffff" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M40 27H54M40 34H50" stroke="#e4e2e8" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}
