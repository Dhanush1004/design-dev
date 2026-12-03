"use client";

import React, { Component, Suspense, useSyncExternalStore } from "react";
import dynamic from "next/dynamic";

function HeroSceneFallback() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      {/* Lightweight ambient aura + architectural wireframe rings for SSR / mobile / reduced-motion */}
      <div className="absolute left-1/2 top-[44%] h-[320px] w-[320px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle_at_35%_35%,rgba(255,255,255,0.42),rgba(38,154,237,0.22)_46%,rgba(101,141,178,0.06)_74%,transparent_100%)] blur-[2px] sm:h-[420px] sm:w-[420px]" />
      <div className="absolute left-1/2 top-[44%] h-[270px] w-[270px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/30 shadow-[0_18px_48px_rgba(38,154,237,0.18)] sm:h-[360px] sm:w-[360px]" />
      <div className="absolute left-1/2 top-[44%] h-[200px] w-[200px] -translate-x-1/2 -translate-y-1/2 rotate-12 rounded-[36px] border border-white/25 bg-white/[0.06] backdrop-blur-[3px] sm:h-[260px] sm:w-[260px]" />

      <div className="absolute left-[8%] top-[24%] hidden rounded-full border border-white/40 bg-white/15 px-3 py-1 text-[11px] font-semibold tracking-wide text-white/90 shadow-[0_8px_24px_rgba(25,78,128,0.16)] backdrop-blur-md md:block">
        TS / Next.js
      </div>
      <div className="absolute right-[9%] top-[28%] hidden rounded-full border border-white/40 bg-white/15 px-3 py-1 text-[11px] font-semibold tracking-wide text-white/90 shadow-[0_8px_24px_rgba(25,78,128,0.16)] backdrop-blur-md md:block">
        WebGL · Shaders
      </div>
      <div className="absolute bottom-[23%] left-[12%] hidden rounded-full border border-white/40 bg-white/15 px-3 py-1 text-[11px] font-semibold tracking-wide text-white/90 shadow-[0_8px_24px_rgba(25,78,128,0.16)] backdrop-blur-md md:block">
        AI Agents · APIs
      </div>
      <div className="absolute bottom-[25%] right-[11%] hidden rounded-full border border-white/40 bg-white/15 px-3 py-1 text-[11px] font-semibold tracking-wide text-white/90 shadow-[0_8px_24px_rgba(25,78,128,0.16)] backdrop-blur-md md:block">
        Edge Systems
      </div>
    </div>
  );
}

const LazyHeroThreeScene = dynamic(
  () => import("./HeroThreeScene").then((mod) => mod.HeroThreeScene),
  {
    ssr: false,
    loading: () => <HeroSceneFallback />,
  }
);

interface ErrorBoundaryState {
  hasError: boolean;
}

class WebGLErrorBoundary extends Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return <HeroSceneFallback />;
    }
    return this.props.children;
  }
}

let cachedWebGLSupport: boolean | null = null;
function hasWebGLContext(): boolean {
  if (typeof document === "undefined") return false;
  if (cachedWebGLSupport !== null) return cachedWebGLSupport;
  const canvas = document.createElement("canvas");
  cachedWebGLSupport = Boolean(
    canvas.getContext("webgl2") || canvas.getContext("webgl")
  );
  return cachedWebGLSupport;
}

function subscribe3DCapability(callback: () => void): () => void {
  const mobileQuery = window.matchMedia("(max-width: 767px)");
  const reducedQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  mobileQuery.addEventListener("change", callback);
  reducedQuery.addEventListener("change", callback);
  return () => {
    mobileQuery.removeEventListener("change", callback);
    reducedQuery.removeEventListener("change", callback);
  };
}

function get3DCapabilitySnapshot(): boolean {
  if (typeof window === "undefined") return false;
  const mobile = window.matchMedia("(max-width: 767px)").matches;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const lowEnd = (navigator.hardwareConcurrency ?? 4) <= 2;
  return hasWebGLContext() && !mobile && !reduced && !lowEnd;
}

export function HeroSceneShell() {
  const enable3D = useSyncExternalStore(
    subscribe3DCapability,
    get3DCapabilitySnapshot,
    () => false
  );

  if (!enable3D) {
    return <HeroSceneFallback />;
  }

  return (
    <WebGLErrorBoundary>
      <Suspense fallback={<HeroSceneFallback />}>
        <LazyHeroThreeScene />
      </Suspense>
    </WebGLErrorBoundary>
  );
}
