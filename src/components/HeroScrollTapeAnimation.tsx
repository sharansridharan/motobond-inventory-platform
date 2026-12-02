import { useEffect, useRef, useState } from "react";

interface HeroScrollTapeAnimationProps {
  imageSrc: string;
  alt?: string;
}

export const HERO_SCROLL_RANGE_START_PX = 0;
export function getHeroScrollRangeEndPx(viewportHeight: number): number {
  return Math.round(Math.max(520, Math.min(880, viewportHeight * 0.95)));
}

export function HeroScrollTapeAnimation({
  imageSrc,
  alt = "Precision industrial tape manufacturing line",
}: HeroScrollTapeAnimationProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [useStaticFallback, setUseStaticFallback] = useState(false);

  useEffect(() => {
    const checkFallback = () => {
      const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      setUseStaticFallback(reducedMotion);
    };

    checkFallback();
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    mq.addEventListener("change", checkFallback);
    return () => {
      mq.removeEventListener("change", checkFallback);
    };
  }, []);

  useEffect(() => {
    if (useStaticFallback) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      setUseStaticFallback(true);
      return;
    }

    const baseImg = new Image();
    baseImg.src = imageSrc;

    let rafId = 0;
    let isDisposed = false;
    let targetScrollProgress = 0;
    let smoothScrollProgress = 0;
    const startTime = performance.now();

    const computeScrollProgress = () => {
      const rangeEnd = getHeroScrollRangeEndPx(window.innerHeight || 800);
      const raw =
        (window.scrollY - HERO_SCROLL_RANGE_START_PX) /
        Math.max(1, rangeEnd - HERO_SCROLL_RANGE_START_PX);
      return Math.max(0, Math.min(1, raw));
    };

    const handleScroll = () => {
      targetScrollProgress = computeScrollProgress();
    };

    targetScrollProgress = computeScrollProgress();
    smoothScrollProgress = targetScrollProgress;
    window.addEventListener("scroll", handleScroll, { passive: true });

    const renderFrame = (now: number) => {
      if (isDisposed) return;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const cssW = Math.max(280, canvas.clientWidth);
      const cssH = Math.max(280, canvas.clientHeight);
      const targetW = Math.floor(cssW * dpr);
      const targetH = Math.floor(cssH * dpr);
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }

      // Independent 24/7 continuous time clock (never stops, pauses or resets)
      const elapsedSec = (now - startTime) * 0.001;
      const continuousTheta = -(elapsedSec * 1.35);

      // Independent damped scroll contribution enhancing downward tape feed velocity
      smoothScrollProgress += (targetScrollProgress - smoothScrollProgress) * 0.12;

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, cssW, cssH);

      if (baseImg.complete && baseImg.naturalWidth > 0) {
        // Align pixel coordinates identically to CSS object-fit: cover for motobond-factory.png
        const imgAspect = baseImg.naturalWidth / baseImg.naturalHeight;
        const boxAspect = cssW / cssH;
        const posX = cssW <= 960 ? 0.63 : 0.5;
        const posY = 0.5;

        let drawW = cssW;
        let drawH = cssH;
        if (boxAspect > imgAspect) {
          drawW = cssW;
          drawH = cssW / imgAspect;
        } else {
          drawH = cssH;
          drawW = cssH * imgAspect;
        }
        const dx = (cssW - drawW) * posX;
        const dy = (cssH - drawH) * posY;

        const ix = (nx: number) => dx + nx * drawW;
        const iy = (ny: number) => dy + ny * drawH;

        // 1. Preserve 100% of the exact uploaded industrial machine & tape photograph
        ctx.drawImage(baseImg, dx, dy, drawW, drawH);

        // ============================================================
        // 2. CONTINUOUS UPPER CHROME ROLLER ROTATION HIGHLIGHTS
        // ============================================================
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(ix(0.665), iy(0.205));
        ctx.lineTo(ix(0.925), iy(0.115));
        ctx.lineTo(ix(0.935), iy(0.195));
        ctx.lineTo(ix(0.675), iy(0.285));
        ctx.closePath();
        ctx.clip();

        const rollerShift = (elapsedSec * 0.72) % 1;
        for (let b = -1; b <= 3; b++) {
          const offset = (b + rollerShift) * 0.024 - 0.01;
          ctx.strokeStyle = "rgba(255, 255, 255, 0.24)";
          ctx.lineWidth = Math.max(1.5, drawH * 0.0045);
          ctx.beginPath();
          ctx.moveTo(ix(0.66), iy(0.225 + offset));
          ctx.lineTo(ix(0.935), iy(0.135 + offset));
          ctx.stroke();
        }
        ctx.restore();

        // ============================================================
        // 3. CONTINUOUS TOP-TO-BOTTOM ORANGE TAPE FEEDING + SCROLL BOOST
        // ============================================================
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(ix(0.768), iy(0.0));
        ctx.lineTo(ix(0.838), iy(0.0));
        ctx.quadraticCurveTo(ix(0.798), iy(0.12), ix(0.765), iy(0.21));
        ctx.quadraticCurveTo(ix(0.745), iy(0.245), ix(0.695), iy(0.265));
        ctx.lineTo(ix(0.595), iy(0.29));
        ctx.quadraticCurveTo(ix(0.675), iy(0.22), ix(0.718), iy(0.17));
        ctx.quadraticCurveTo(ix(0.742), iy(0.09), ix(0.768), iy(0.0));
        ctx.closePath();
        ctx.clip();

        // Continuous physical downward flow + additive scroll travel
        const feedPhase = (elapsedSec * 0.42 + smoothScrollProgress * 1.8) % 1;
        for (let s = -1; s <= 4; s++) {
          const v = (s * 0.24 + feedPhase * 0.24 + 1) % 1;
          const py = v * 0.31;
          const pxCenter = 0.802 - v * 0.115;

          const bandGrad = ctx.createLinearGradient(
            ix(pxCenter - 0.03),
            iy(py - 0.025),
            ix(pxCenter + 0.03),
            iy(py + 0.035)
          );
          bandGrad.addColorStop(0, "rgba(255, 110, 48, 0)");
          bandGrad.addColorStop(0.45, "rgba(255, 228, 206, 0.28)");
          bandGrad.addColorStop(0.55, "rgba(180, 28, 0, 0.16)");
          bandGrad.addColorStop(1, "rgba(255, 110, 48, 0)");

          ctx.fillStyle = bandGrad;
          ctx.fillRect(ix(0.58), iy(py - 0.04), drawW * 0.28, drawH * 0.075);
        }

        // Travelling subtle seam / splice line descending downwards continuously
        const seamY = (feedPhase * 0.31);
        const seamLeftX = 0.768 - (seamY / 0.28) * 0.08;
        const seamRightX = 0.838 - (seamY / 0.28) * 0.08;
        ctx.strokeStyle = "rgba(255, 232, 212, 0.44)";
        ctx.lineWidth = Math.max(1.4, drawH * 0.0026);
        ctx.beginPath();
        ctx.moveTo(ix(seamLeftX), iy(seamY));
        ctx.lineTo(ix(seamRightX), iy(seamY - 0.012));
        ctx.stroke();
        ctx.restore();

        // ============================================================
        // 4. CONTINUOUS 360° ROTATION OVERLAY ON EXACT PHOTOGRAPHIC ROLL
        // ============================================================
        const sideCx = 0.742;
        const sideCy = 0.506;
        const sideRx = 0.138;
        const sideRy = 0.268;

        const backCx = 0.650;
        const backCy = 0.488;
        const backRx = 0.125;
        const backRy = 0.262;

        // 4A. Glossy Moving Wrap Specular Glint Over Real Orange Outer Surface
        ctx.save();
        ctx.beginPath();
        ctx.ellipse(
          ix(backCx),
          iy(backCy),
          drawW * backRx,
          drawH * backRy,
          0,
          Math.PI * 0.52,
          Math.PI * 1.48
        );
        ctx.ellipse(
          ix(sideCx),
          iy(sideCy),
          drawW * sideRx,
          drawH * sideRy,
          0,
          Math.PI * 1.48,
          Math.PI * 0.52,
          true
        );
        ctx.closePath();
        ctx.clip();

        // Smooth continuous downward wrap highlight sweeping over original photo orange tape
        for (let w = 0; w < 2; w++) {
          const wrapPhase = ((-continuousTheta / (Math.PI * 2) + w * 0.5) % 1 + 1) % 1;
          const wrapY = sideCy - sideRy + wrapPhase * (sideRy * 2);

          const sheenGrad = ctx.createLinearGradient(0, iy(wrapY - 0.055), 0, iy(wrapY + 0.055));
          sheenGrad.addColorStop(0, "rgba(255, 255, 255, 0)");
          sheenGrad.addColorStop(0.5, "rgba(255, 224, 200, 0.24)");
          sheenGrad.addColorStop(1, "rgba(255, 255, 255, 0)");
          ctx.fillStyle = sheenGrad;
          ctx.fillRect(ix(0.47), iy(wrapY - 0.055), drawW * 0.30, drawH * 0.11);

          // Subtle rotating wrap-layer seam travelling down the belly
          ctx.strokeStyle = "rgba(110, 18, 0, 0.24)";
          ctx.lineWidth = Math.max(1.3, drawH * 0.0024);
          ctx.beginPath();
          ctx.moveTo(ix(0.49), iy(wrapY));
          ctx.lineTo(ix(0.75), iy(wrapY + 0.015));
          ctx.stroke();
        }
        ctx.restore();

        // 4B. Continuous Radial Specular Sweep & Rotation Spokes Over Real Dark Side Face
        // Clipped around the inner cardboard core and leaving original chuck occluder untouched
        ctx.save();
        ctx.beginPath();
        ctx.ellipse(ix(sideCx), iy(sideCy), drawW * sideRx, drawH * sideRy, 0, 0, Math.PI * 2);
        const coreCx = 0.754;
        const coreCy = 0.506;
        const coreRx = 0.062;
        const coreRy = 0.126;
        ctx.ellipse(
          ix(coreCx),
          iy(coreCy),
          drawW * coreRx,
          drawH * coreRy,
          0,
          0,
          Math.PI * 2,
          true
        );
        ctx.clip("evenodd");

        // Subtract front spindle chuck silhouette from right side so rotation stays strictly behind chuck!
        ctx.beginPath();
        // Rotating directional light-sheen wedge & subtle spoke highlights
        for (let k = 0; k < 4; k++) {
          const a = continuousTheta + (k * Math.PI * 2) / 4;
          const cosA = Math.cos(a);
          const sinA = Math.sin(a);
          // Skip angle wedge occluded by front right chuck (approx x > 0.76, |sinA| < 0.36)
          if (cosA > 0.35 && Math.abs(sinA) < 0.38) continue;

          ctx.strokeStyle =
            k % 2 === 0 ? "rgba(255, 255, 255, 0.10)" : "rgba(253, 55, 6, 0.08)";
          ctx.lineWidth = 3.2;
          ctx.beginPath();
          ctx.moveTo(ix(coreCx + cosA * coreRx * 1.04), iy(coreCy + sinA * coreRy * 1.04));
          ctx.lineTo(ix(sideCx + cosA * sideRx * 0.96), iy(sideCy + sinA * sideRy * 0.96));
          ctx.stroke();
        }
        ctx.restore();

        // 4C. Continuous Rotation Marks Over Original Kraft Cardboard Core Collar
        ctx.save();
        ctx.beginPath();
        ctx.ellipse(ix(coreCx), iy(coreCy), drawW * coreRx, drawH * coreRy, 0, 0, Math.PI * 2);
        const innerHoleRx = 0.045;
        const innerHoleRy = 0.094;
        ctx.ellipse(
          ix(coreCx + 0.005),
          iy(coreCy),
          drawW * innerHoleRx,
          drawH * innerHoleRy,
          0,
          0,
          Math.PI * 2,
          true
        );
        ctx.clip("evenodd");

        for (let c = 0; c < 4; c++) {
          const ca = continuousTheta + (c * Math.PI) / 2;
          const cosC = Math.cos(ca);
          const sinC = Math.sin(ca);
          if (cosC > 0.3 && Math.abs(sinC) < 0.45) continue;

          ctx.strokeStyle = "rgba(62, 40, 18, 0.42)";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(
            ix(coreCx + cosC * innerHoleRx * 1.04),
            iy(coreCy + sinC * innerHoleRy * 1.04)
          );
          ctx.lineTo(ix(coreCx + cosC * coreRx * 0.96), iy(coreCy + sinC * coreRy * 0.96));
          ctx.stroke();
        }
        ctx.restore();

        // 4D. Synchronized Rotating Highlight Sweep on Chrome Spindle Chuck
        ctx.save();
        ctx.beginPath();
        ctx.ellipse(
          ix(0.795),
          iy(0.506),
          drawW * 0.044,
          drawH * 0.088,
          0,
          Math.PI * 0.5,
          Math.PI * 1.5
        );
        ctx.lineTo(ix(0.955), iy(0.385));
        ctx.lineTo(ix(0.955), iy(0.625));
        ctx.closePath();
        ctx.clip();

        // Preserve exact photo chuck first, then overlay smooth synchronized sheen
        ctx.drawImage(baseImg, dx, dy, drawW, drawH);

        const chuckPhase = ((-continuousTheta / (Math.PI * 2)) % 1 + 1) % 1;
        const glY = 0.42 + chuckPhase * 0.17;
        const glGrad = ctx.createLinearGradient(0, iy(glY - 0.03), 0, iy(glY + 0.03));
        glGrad.addColorStop(0, "rgba(255, 255, 255, 0)");
        glGrad.addColorStop(0.5, "rgba(255, 255, 255, 0.25)");
        glGrad.addColorStop(1, "rgba(255, 255, 255, 0)");
        ctx.fillStyle = glGrad;
        ctx.fillRect(ix(0.75), iy(glY - 0.03), drawW * 0.095, drawH * 0.06);
        ctx.restore();
      }

      ctx.restore();
      rafId = window.requestAnimationFrame(renderFrame);
    };

    rafId = window.requestAnimationFrame(renderFrame);

    return () => {
      isDisposed = true;
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", handleScroll);
    };
  }, [imageSrc, useStaticFallback]);

  if (useStaticFallback) {
    return <img className="hero-machine-fallback" src={imageSrc} alt={alt} />;
  }

  return <canvas ref={canvasRef} className="hero-scroll-canvas" aria-label={alt} />;
}

export default HeroScrollTapeAnimation;

