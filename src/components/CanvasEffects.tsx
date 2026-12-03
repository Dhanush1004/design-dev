"use client";

import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP);

function shouldReduceEffects(): boolean {
  if (typeof window === "undefined") return false;
  const prefersReduced = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;
  const lowCores = (navigator.hardwareConcurrency ?? 4) <= 2;
  return prefersReduced || lowCores;
}

export function PeekingEyesCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const targetLookRef = useRef({ x: 0, y: 1.5 });
  const currentLookRef = useRef({ x: 0, y: 1.5 });
  const lastMoveTimeRef = useRef(0);
  const pointerActiveRef = useRef(false);
  const isHoveringInteractiveRef = useRef(false);

  // Connect the eye cursor position directly to the mouse via GSAP quickTo()
  useGSAP(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const restX = 24;
    const restY = 12;
    gsap.set(canvas, { x: restX, y: restY });

    if (shouldReduceEffects()) return;

    const mm = gsap.matchMedia();
    mm.add(
      {
        canHover: "(hover: hover) and (pointer: fine)",
        reduce: "(prefers-reduced-motion: reduce)",
      },
      (context) => {
        const { canHover, reduce } = context.conditions ?? {
          canHover: false,
          reduce: false,
        };
        if (!canHover || reduce) return;

        const xTo = gsap.quickTo(canvas, "x", {
          duration: 0.12,
          ease: "power3.out",
        });
        const yTo = gsap.quickTo(canvas, "y", {
          duration: 0.12,
          ease: "power3.out",
        });

        let lastClientX = restX;
        let lastClientY = restY;

        const onPointerMove = (e: PointerEvent) => {
          if (e.pointerType === "touch") return;

          // Center the 72x44 eye cursor right on the pointer hotspot
          const targetX = e.clientX - 36;
          const targetY = e.clientY - 22;

          xTo(targetX);
          yTo(targetY);

          const targetEl = e.target as HTMLElement | null;
          const interactive = Boolean(
            targetEl?.closest(
              'a, button, [role="button"], input, textarea, select, summary'
            )
          );
          if (interactive !== isHoveringInteractiveRef.current) {
            isHoveringInteractiveRef.current = interactive;
            gsap.to(canvas, {
              scale: interactive ? 1.14 : 1,
              duration: 0.2,
              ease: "back.out(1.7)",
              overwrite: "auto",
            });
          }

          const vx = e.clientX - lastClientX;
          const vy = e.clientY - lastClientY;
          lastClientX = e.clientX;
          lastClientY = e.clientY;

          // Look toward movement direction, then settle centered when paused
          pointerActiveRef.current = true;
          lastMoveTimeRef.current = performance.now();
          const speed = Math.hypot(vx, vy);
          if (speed > 2) {
            const angle = Math.atan2(vy, vx);
            targetLookRef.current.x = Math.cos(angle) * 4.8;
            targetLookRef.current.y = Math.sin(angle) * 6.0;
          } else {
            targetLookRef.current.x = 0;
            targetLookRef.current.y = 0;
          }
        };

        const onPointerDown = (e: PointerEvent) => {
          if (e.pointerType === "touch") return;
          gsap.fromTo(
            canvas,
            { scale: 0.82 },
            {
              scale: isHoveringInteractiveRef.current ? 1.14 : 1,
              duration: 0.26,
              ease: "back.out(2)",
              overwrite: "auto",
            }
          );
        };

        const onMouseLeave = () => {
          pointerActiveRef.current = false;
          isHoveringInteractiveRef.current = false;
          gsap.to(canvas, { scale: 1, duration: 0.2, overwrite: "auto" });
          xTo(restX);
          yTo(restY);
          targetLookRef.current.x = 0;
          targetLookRef.current.y = 1.5;
        };

        window.addEventListener("pointermove", onPointerMove, { passive: true });
        window.addEventListener("pointerdown", onPointerDown, { passive: true });
        document.addEventListener("mouseleave", onMouseLeave);

        return () => {
          window.removeEventListener("pointermove", onPointerMove);
          window.removeEventListener("pointerdown", onPointerDown);
          document.removeEventListener("mouseleave", onMouseLeave);
        };
      }
    );
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const desktopFinePointerMq = window.matchMedia(
      "(min-width: 768px) and (hover: hover) and (pointer: fine)"
    );
    const reduce = shouldReduceEffects();
    if (reduce) {
      document.documentElement.classList.add("reduced-effects");
    }

    if (reduce || !desktopFinePointerMq.matches) {
      return;
    }

    let rafId = 0;

    const drawEyes = (time: number) => {
      const w = 72;
      const h = 44;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
        canvas.width = w * dpr;
        canvas.height = h * dpr;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      // Periodic blink every ~4.5s
      const cycle = (time / 1000) % 4.5;
      const blink =
        !reduce && cycle > 4.25
          ? Math.abs(Math.sin(((cycle - 4.25) / 0.25) * Math.PI))
          : 0;
      const eyeScaleY = Math.max(0.12, 1 - blink * 0.88);

      // When cursor pauses while active, smoothly center pupils on the hotspot
      if (
        pointerActiveRef.current &&
        performance.now() - lastMoveTimeRef.current > 140
      ) {
        targetLookRef.current.x = 0;
        targetLookRef.current.y = 0;
      }

      // Smoothly damp pupil position toward target
      currentLookRef.current.x +=
        (targetLookRef.current.x - currentLookRef.current.x) * 0.18;
      currentLookRef.current.y +=
        (targetLookRef.current.y - currentLookRef.current.y) * 0.18;

      const lookX = reduce ? 0 : currentLookRef.current.x;
      const lookY = reduce ? 1.5 : currentLookRef.current.y;

      const isInteractive = isHoveringInteractiveRef.current;
      const centers = [21, 51];
      for (const cx of centers) {
        const cy = 22;
        ctx.save();
        ctx.translate(cx, cy);
        ctx.scale(1, eyeScaleY);

        // White sclera
        ctx.beginPath();
        ctx.ellipse(0, 0, 11.5, 15, 0, 0, Math.PI * 2);
        ctx.fillStyle = "#ffffff";
        ctx.fill();
        ctx.lineWidth = isInteractive ? 2.6 : 2.2;
        ctx.strokeStyle = isInteractive ? "#269aed" : "#252525";
        ctx.stroke();

        // Dark pupil
        if (eyeScaleY > 0.3) {
          ctx.beginPath();
          ctx.arc(lookX, lookY, isInteractive ? 5.6 : 5, 0, Math.PI * 2);
          ctx.fillStyle = "#252525";
          ctx.fill();

          ctx.beginPath();
          ctx.arc(lookX - 1.5, lookY - 1.7, 1.7, 0, Math.PI * 2);
          ctx.fillStyle = "#ffffff";
          ctx.fill();
        }
        ctx.restore();
      }

      // Subtle center hotspot dot between the eyes for precise clicking
      if (pointerActiveRef.current) {
        ctx.beginPath();
        ctx.arc(36, 22, isInteractive ? 2.6 : 1.8, 0, Math.PI * 2);
        ctx.fillStyle = isInteractive ? "#269aed" : "#252525";
        ctx.fill();
        ctx.lineWidth = 1;
        ctx.strokeStyle = "#ffffff";
        ctx.stroke();
      }

      if (!reduce) {
        rafId = window.requestAnimationFrame(drawEyes);
      }
    };

    const syncPointerVisibility = () => {
      if (!desktopFinePointerMq.matches) {
        if (rafId) {
          window.cancelAnimationFrame(rafId);
          rafId = 0;
        }
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      } else if (!rafId) {
        rafId = window.requestAnimationFrame(drawEyes);
      }
    };

    desktopFinePointerMq.addEventListener("change", syncPointerVisibility);
    rafId = window.requestAnimationFrame(drawEyes);

    return () => {
      desktopFinePointerMq.removeEventListener("change", syncPointerVisibility);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="eye-cursor-canvas gsap-will-transform pointer-events-none fixed left-0 top-0 z-50 h-[44px] w-[72px] drop-shadow-[0_4px_10px_rgba(0,0,0,0.22)]"
    />
  );
}

export function DoodleCanvas({
  variant = "spark",
  color = "#269aed",
  className = "",
}: {
  variant?: "spark" | "wave" | "orbit";
  color?: string;
  className?: string;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduce = shouldReduceEffects();
    let rafId = 0;

    const render = (time: number) => {
      const size = 90;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      if (canvas.width !== size * dpr || canvas.height !== size * dpr) {
        canvas.width = size * dpr;
        canvas.height = size * dpr;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, size, size);

      const t = reduce ? 0 : time * 0.0022;
      ctx.strokeStyle = color;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.lineWidth = 3;

      if (variant === "spark") {
        const pulse = 1 + Math.sin(t) * 0.08;
        ctx.save();
        ctx.translate(45, 45);
        ctx.scale(pulse, pulse);
        ctx.rotate(Math.sin(t * 0.7) * 0.12);
        ctx.beginPath();
        for (let i = 0; i < 6; i++) {
          const angle = (i / 6) * Math.PI * 2;
          ctx.moveTo(Math.cos(angle) * 10, Math.sin(angle) * 10);
          ctx.lineTo(Math.cos(angle) * 26, Math.sin(angle) * 26);
        }
        ctx.stroke();
        ctx.restore();
      } else if (variant === "wave") {
        ctx.beginPath();
        for (let x = 12; x <= 78; x += 2) {
          const y = 45 + Math.sin(x * 0.16 + t) * 10;
          if (x === 12) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      } else {
        ctx.save();
        ctx.translate(45, 45);
        ctx.rotate(t * 0.5);
        ctx.beginPath();
        ctx.ellipse(0, 0, 28, 12, 0.4, 0, Math.PI * 1.75);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(24, 6, 4.5, 0, Math.PI * 2);
        ctx.fillStyle = "#e0fd72";
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }

      if (!reduce) {
        rafId = window.requestAnimationFrame(render);
      }
    };

    const observer = new ResizeObserver(() => {
      if (reduce) render(0);
    });
    observer.observe(canvas);
    rafId = window.requestAnimationFrame(render);

    return () => {
      observer.disconnect();
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [color, variant]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none h-[90px] w-[90px] drop-shadow-[0_3px_6px_rgba(0,0,0,0.12)] ${className}`}
    />
  );
}
