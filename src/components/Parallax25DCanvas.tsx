"use client";

import React, { useEffect, useRef } from "react";
import * as THREE from "three";

export type ParallaxCardVariant = "pulsecloud" | "kinetix";

interface LayerConfig {
  pngDataUrl: string;
  width: number;
  height: number;
  pw: number;
  base: [number, number, number];
  pFactor: number;
  renderOrder: number;
  scrollFX: number;
  scrollFY: number;
}

function createSpritePng(
  width: number,
  height: number,
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void
): string {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.clearRect(0, 0, width, height);
    draw(ctx, width, height);
  }
  return canvas.toDataURL("image/png");
}

function buildVariantLayers(variant: ParallaxCardVariant): LayerConfig[] {
  const isPulse = variant === "pulsecloud";
  const accent = isPulse ? "#269aed" : "#34c75a";
  const accentSoft = isPulse ? "rgba(38, 154, 237, 0.24)" : "rgba(52, 199, 90, 0.24)";

  // Layer 0 (Background): translucent blueprint crosshair & subtle orbital ring (800x500)
  const bgUrl = createSpritePng(800, 500, (ctx, w, h) => {
    const cx = w * 0.5;
    const cy = h * 0.5;

    ctx.strokeStyle = "rgba(255, 255, 255, 0.26)";
    ctx.lineWidth = 2;
    ctx.setLineDash([8, 8]);
    ctx.beginPath();
    ctx.arc(cx, cy, 175, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = accentSoft;
    ctx.lineWidth = 3;
    ctx.setLineDash([]);
    ctx.beginPath();
    ctx.arc(cx, cy, 128, Math.PI * 0.15, Math.PI * 1.45);
    ctx.stroke();

    // Fine coordinate crosshair ticks
    ctx.strokeStyle = "rgba(255, 255, 255, 0.3)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(cx - 210, cy);
    ctx.lineTo(cx - 140, cy);
    ctx.moveTo(cx + 140, cy);
    ctx.lineTo(cx + 210, cy);
    ctx.stroke();
  });

  // Layer 1 (Midground): floating glass HUD telemetry card (520x280)
  const midUrl = createSpritePng(520, 280, (ctx, w, h) => {
    const pad = 16;
    const rw = w - pad * 2;
    const rh = h - pad * 2;

    // Soft glow drop
    ctx.fillStyle = "rgba(18, 42, 72, 0.24)";
    ctx.beginPath();
    ctx.roundRect(pad + 4, pad + 8, rw, rh, 26);
    ctx.fill();

    // Frosted card surface
    const grad = ctx.createLinearGradient(0, pad, w, h - pad);
    grad.addColorStop(0, "rgba(250, 249, 251, 0.88)");
    grad.addColorStop(1, "rgba(229, 242, 250, 0.78)");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.roundRect(pad, pad, rw, rh, 26);
    ctx.fill();

    ctx.strokeStyle = "rgba(255, 255, 255, 0.95)";
    ctx.lineWidth = 3;
    ctx.stroke();

    // Header label
    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.arc(pad + 34, pad + 42, 8, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#252525";
    ctx.font = "700 22px 'Mona Sans', sans-serif";
    ctx.fillText(
      isPulse ? "EDGE TELEMETRY" : "AGENT WORKFLOW",
      pad + 54,
      pad + 50
    );

    // Mini sparkline curve
    ctx.strokeStyle = accent;
    ctx.lineWidth = 5;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.beginPath();
    const pts = isPulse
      ? [0.72, 0.65, 0.68, 0.48, 0.52, 0.32, 0.28, 0.22]
      : [0.68, 0.56, 0.6, 0.42, 0.34, 0.38, 0.2, 0.16];
    pts.forEach((py, idx) => {
      const px = pad + 34 + (idx / (pts.length - 1)) * (rw - 68);
      const yPos = pad + 88 + py * 115;
      if (idx === 0) ctx.moveTo(px, yPos);
      else ctx.lineTo(px, yPos);
    });
    ctx.stroke();

    // Bottom readout pill
    ctx.fillStyle = "#252525";
    ctx.font = "600 19px 'Mona Sans', sans-serif";
    ctx.fillText(
      isPulse ? "18M events/sec · 99.99%" : "42 agents · 38ms P95",
      pad + 34,
      h - pad - 28
    );
  });

  // Layer 2 (Foreground): tactile floating pill chip (340x130)
  const fgUrl = createSpritePng(340, 130, (ctx, w, h) => {
    const pad = 12;
    const rw = w - pad * 2;
    const rh = h - pad * 2;

    ctx.fillStyle = "rgba(25, 78, 128, 0.26)";
    ctx.beginPath();
    ctx.roundRect(pad + 3, pad + 6, rw, rh, 52);
    ctx.fill();

    ctx.fillStyle = isPulse ? "#e0fd72" : "#f3ea9a";
    ctx.beginPath();
    ctx.roundRect(pad, pad, rw, rh, 52);
    ctx.fill();

    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 3.5;
    ctx.stroke();

    ctx.fillStyle = "#252525";
    ctx.beginPath();
    ctx.arc(pad + 44, h * 0.5, 11, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#ffffff";
    ctx.font = "700 14px sans-serif";
    ctx.fillText("2.5", pad + 34, h * 0.5 + 5);

    ctx.fillStyle = "#252525";
    ctx.font = "700 24px 'Mona Sans', sans-serif";
    ctx.fillText(isPulse ? "LIVE MESH" : "MULTI-AGENT", pad + 72, h * 0.5 + 8);
  });

  // 3 stacked PlaneGeometry layers following threejs-parallax factor & scrollFX/Y guidelines
  return [
    {
      pngDataUrl: bgUrl,
      width: 800,
      height: 500,
      pw: 5.2,
      base: [0.0, 0.0, -0.8],
      pFactor: 0.07,
      renderOrder: 0,
      scrollFX: 0.0,
      scrollFY: 0.08,
    },
    {
      pngDataUrl: midUrl,
      width: 520,
      height: 280,
      pw: 2.35,
      base: isPulse ? [0.95, -0.58, -0.2] : [-0.95, -0.52, -0.2],
      pFactor: 0.22,
      renderOrder: 1,
      scrollFX: isPulse ? 0.42 : -0.42,
      scrollFY: -0.2,
    },
    {
      pngDataUrl: fgUrl,
      width: 340,
      height: 130,
      pw: 1.55,
      base: isPulse ? [-1.05, 0.72, 0.15] : [1.05, 0.74, 0.15],
      pFactor: 0.38,
      renderOrder: 2,
      scrollFX: isPulse ? -0.38 : 0.38,
      scrollFY: 0.3,
    },
  ];
}

export function Parallax25DCanvas({
  containerId,
  variant,
}: {
  containerId: string;
  variant: ParallaxCardVariant;
}) {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    const isMobile = window.matchMedia("(max-width: 767px)").matches;
    const lowEnd = (navigator.hardwareConcurrency ?? 4) <= 2;
    if (prefersReduced || isMobile || lowEnd) return;

    let W = container.offsetWidth;
    let H = container.offsetHeight;
    if (W === 0 || H === 0) return;

    const canvas = document.createElement("canvas");
    canvas.style.cssText =
      "position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none;";
    container.appendChild(canvas);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      canvas.remove();
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(W, H, false);
    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(55, W / H, 0.1, 100);
    camera.position.z = 5;

    const layers: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>[] = [];
    const loadedTextures: THREE.Texture[] = [];
    const loader = new THREE.TextureLoader();
    let disposed = false;

    const makeLayer = (cfg: LayerConfig, tex: THREE.Texture) => {
      const aspectRatio = cfg.width / cfg.height;
      const pw = cfg.pw;
      const ph = pw / aspectRatio;
      const geo = new THREE.PlaneGeometry(pw, ph);
      const mat = new THREE.MeshBasicMaterial({
        map: tex,
        transparent: true,
        depthWrite: false,
        depthTest: false,
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(cfg.base[0], cfg.base[1], cfg.base[2]);
      mesh.renderOrder = cfg.renderOrder;
      mesh.userData.base = cfg.base;
      mesh.userData.pFactor = cfg.pFactor;
      mesh.userData.scrollFX = cfg.scrollFX;
      mesh.userData.scrollFY = cfg.scrollFY;
      scene.add(mesh);
      layers.push(mesh);
    };

    const layerConfigs = buildVariantLayers(variant);
    Promise.all(
      layerConfigs.map(
        (cfg) =>
          new Promise<{ cfg: LayerConfig; tex: THREE.Texture }>((res, rej) => {
            loader.load(
              cfg.pngDataUrl,
              (tex) => {
                tex.colorSpace = THREE.SRGBColorSpace;
                res({ cfg, tex });
              },
              undefined,
              rej
            );
          })
      )
    )
      .then((results) => {
        if (disposed) {
          results.forEach(({ tex }) => tex.dispose());
          return;
        }
        results.forEach(({ cfg, tex }) => {
          loadedTextures.push(tex);
          makeLayer(cfg, tex);
        });
      })
      .catch(() => {});

    // Mouse tracking + scroll progress tracking per threejs-parallax spec
    let tX = 0;
    let tY = 0;
    let cX = 0;
    let cY = 0;
    let scrollProg = 0;
    let smoothScrollProg = 0;
    let isInViewport = true;

    const onMouseMove = (e: MouseEvent) => {
      tX = (e.clientX / window.innerWidth - 0.5) * 2;
      tY = -(e.clientY / window.innerHeight - 0.5) * 2;
    };

    const updateScrollProg = () => {
      const rect = container.getBoundingClientRect();
      const vh = window.innerHeight;
      const mid = rect.top + rect.height * 0.5;
      scrollProg = (vh * 0.5 - mid) / (vh * 0.5 + rect.height * 0.5);
      scrollProg = Math.max(-1.4, Math.min(1.4, scrollProg));
    };

    document.addEventListener("mousemove", onMouseMove, { passive: true });
    window.addEventListener("scroll", updateScrollProg, { passive: true });
    updateScrollProg();

    const resizeObserver = new ResizeObserver(() => {
      W = container.offsetWidth;
      H = container.offsetHeight;
      if (W === 0 || H === 0) return;
      camera.aspect = W / H;
      camera.updateProjectionMatrix();
      renderer.setSize(W, H, false);
      updateScrollProg();
    });
    resizeObserver.observe(container);

    const visibilityObserver = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        isInViewport = entry ? entry.isIntersecting : true;
      },
      { threshold: 0.02 }
    );
    visibilityObserver.observe(container);

    let rafId = 0;
    const animate = () => {
      rafId = window.requestAnimationFrame(animate);
      if (!isInViewport || layers.length === 0) return;

      cX += (tX - cX) * 0.065;
      cY += (tY - cY) * 0.065;
      smoothScrollProg += (scrollProg - smoothScrollProg) * 0.06;

      camera.rotation.y = cX * 0.035;
      camera.rotation.x = cY * 0.025;

      for (const layer of layers) {
        const [bx, by] = layer.userData.base as [number, number, number];
        const f = layer.userData.pFactor as number;
        const sx = (layer.userData.scrollFX as number) || 0;
        const sy = (layer.userData.scrollFY as number) || 0;
        layer.position.x = bx + cX * f + sx * smoothScrollProg;
        layer.position.y = by + cY * f + sy * smoothScrollProg;
      }

      renderer.render(scene, camera);
    };
    rafId = window.requestAnimationFrame(animate);

    return () => {
      disposed = true;
      window.cancelAnimationFrame(rafId);
      document.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("scroll", updateScrollProg);
      resizeObserver.disconnect();
      visibilityObserver.disconnect();

      layers.forEach((mesh) => {
        mesh.geometry.dispose();
        mesh.material.dispose();
      });
      loadedTextures.forEach((t) => t.dispose());
      renderer.dispose();
      canvas.remove();
    };
  }, [variant]);

  return (
    <div
      id={containerId}
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-10 overflow-hidden"
    />
  );
}
