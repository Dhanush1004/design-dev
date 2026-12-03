"use client";

import React from "react";
import { CodeStickerIcon, SectionHeading, WindowControls } from "./Graphics";
import { DoodleCanvas } from "./CanvasEffects";

interface ProcessPhase {
  step: string;
  title: string;
  summary: string;
  deliverable: string;
  accentBg: string;
  accentInk: string;
}

const PROCESS_PHASES: ProcessPhase[] = [
  {
    step: "01",
    title: "Architecture & Spec",
    summary:
      "We map domain boundaries, API contracts, and latency targets into a concrete engineering blueprint before writing UI code.",
    deliverable: "48h System RFC",
    accentBg: "#e5f2fa",
    accentInk: "#269aed",
  },
  {
    step: "02",
    title: "Core Stack & AI",
    summary:
      "Typed Next.js, Go, and multi-agent pipelines ship behind automated evaluations, schema checks, and clean observability hooks.",
    deliverable: "Typed APIs + Evals",
    accentBg: "#f3ea9a",
    accentInk: "#8a7316",
  },
  {
    step: "03",
    title: "Tactile UI & 3D",
    summary:
      "Hardware-accelerated Three.js scenes and GSAP choreography stay locked at 60fps with graceful low-end and mobile fallbacks.",
    deliverable: "60fps WebGL Budget",
    accentBg: "#e8ffd6",
    accentInk: "#2a7536",
  },
  {
    step: "04",
    title: "Edge Ship & Observe",
    summary:
      "Zero-downtime rollouts with real-time error budgets, Core Web Vitals tracking, and clean handoff documentation for your team.",
    deliverable: "99.98% Uptime SLA",
    accentBg: "#f5e6ea",
    accentInk: "#c93b3a",
  },
];

export function ArchitectureProcess() {
  return (
    <section
      id="process"
      className="graph-paper-bg relative overflow-x-clip px-5 py-[76px] sm:px-6 sm:py-[112px]"
    >
      <DoodleCanvas
        variant="spark"
        color="#269aed"
        className="process-doodle pointer-events-none absolute left-8 top-14 hidden opacity-75 md:block lg:left-24"
      />

      <div className="process-pin-stage mx-auto flex max-w-[1160px] flex-col items-center gap-12">
        <div className="process-reveal flex flex-col items-center text-center">
          <SectionHeading
            title="FROM SPEC TO PRODUCTION"
            stickerLabel="Engineering Process"
            stickerBg="#e5f2fa"
            stickerIconBg="#269aed"
            clipColor="#fd5d5c"
            stickerIcon={<CodeStickerIcon />}
          />
          <p className="font-subhead mt-5 max-w-[640px] text-[17px] text-[#525252] sm:text-[21px]">
            Four disciplined sprints from whiteboard architecture to measurable
            production traffic.
          </p>
        </div>

        {/* Scrubbed Horizontal Progress Track (animated on desktop via ScrollTrigger) */}
        <div className="hidden w-full max-w-[920px] items-center gap-4 lg:flex">
          <span className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#525252]">
            Sprint Pipeline
          </span>
          <div className="relative h-1.5 flex-1 overflow-hidden rounded-full bg-[#252525]/10">
            <div className="process-progress-fill h-full w-full origin-left scale-x-0 rounded-full bg-[#269aed]" />
          </div>
          <span className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#269aed]">
            Scroll to advance
          </span>
        </div>

        {/* Viewport container: vertical grid on mobile/tablet, horizontal scrubbed track on desktop */}
        <div className="process-viewport w-full lg:overflow-hidden">
          <div className="process-track gsap-will-transform grid w-full grid-cols-1 gap-6 sm:grid-cols-2 lg:flex lg:w-max lg:flex-row lg:items-stretch lg:gap-7 lg:py-2 lg:pr-8">
            {PROCESS_PHASES.map((phase) => (
              <article
                key={phase.step}
                className="process-reveal process-card gsap-will-transform flex h-full min-h-[260px] flex-col justify-between rounded-[16px] border-[1.34px] border-white bg-[#faf9fb] p-6 shadow-[0_14px_34px_rgba(38,154,237,0.12)] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1.5 lg:w-[390px] lg:shrink-0"
              >
                <div>
                  <div className="mb-4 flex items-center justify-between border-b border-[#252525]/10 pb-3">
                    <WindowControls />
                    <span
                      style={{
                        backgroundColor: phase.accentBg,
                        color: phase.accentInk,
                      }}
                      className="process-step-badge gsap-will-transform inline-block rounded-full px-2.5 py-0.5 text-[11px] font-bold tracking-[0.04em]"
                    >
                      STEP {phase.step}
                    </span>
                  </div>

                  <h3 className="text-[20px] font-bold tracking-[-0.02em] text-[#252525]">
                    {phase.title}
                  </h3>

                  <p className="mt-2.5 max-w-[65ch] text-[14px] font-medium leading-[1.55] text-[#525252]">
                    {phase.summary}
                  </p>
                </div>

                <div className="mt-6 flex items-center justify-between border-t border-[#252525]/10 pt-3">
                  <span className="text-[11px] font-bold uppercase tracking-[0.06em] text-[#949494]">
                    Output
                  </span>
                  <span className="text-[12px] font-bold text-[#252525]">
                    {phase.deliverable}
                  </span>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
