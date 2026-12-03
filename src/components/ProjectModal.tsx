"use client";

import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import type { ProjectItem } from "@/data/siteData";
import { Paperclip, WindowControls } from "./Graphics";

gsap.registerPlugin(useGSAP);

export function ProjectModal({
  project,
  onClose,
}: {
  project: ProjectItem | null;
  onClose: () => void;
}) {
  const modalRootRef = useRef<HTMLDivElement | null>(null);

  const { contextSafe } = useGSAP(
    () => {
      if (!project) return;

      const mm = gsap.matchMedia();
      mm.add(
        {
          animate: "(prefers-reduced-motion: no-preference)",
          reduce: "(prefers-reduced-motion: reduce)",
        },
        (context) => {
          const reduce = context.conditions?.reduce ?? false;
          if (
            reduce ||
            document.documentElement.classList.contains("reduced-effects")
          ) {
            return;
          }

          // Heavy-weight modal entrance: 360ms, 0% overshoot (gentle high damping)
          // + secondary follow-through on paperclip & content (<200ms stagger budget)
          const tl = gsap.timeline();
          tl.fromTo(
            ".modal-backdrop",
            { autoAlpha: 0 },
            { autoAlpha: 1, duration: 0.24, ease: "power2.out" }
          )
            .fromTo(
              ".modal-window",
              { autoAlpha: 0, y: 24, scale: 0.95 },
              {
                autoAlpha: 1,
                y: 0,
                scale: 1,
                duration: 0.36,
                ease: "power3.out",
                clearProps: "transform",
              },
              "<0.04"
            )
            .fromTo(
              ".modal-clip-follow",
              { y: -14, autoAlpha: 0, rotation: 22 },
              {
                y: 0,
                autoAlpha: 1,
                rotation: 10,
                duration: 0.24,
                ease: "back.out(1.7)",
              },
              "-=0.14"
            )
            .fromTo(
              ".modal-stagger",
              { y: 10, autoAlpha: 0 },
              {
                y: 0,
                autoAlpha: 1,
                duration: 0.24,
                stagger: 0.04,
                ease: "power2.out",
                clearProps: "transform",
              },
              "-=0.18"
            );
        }
      );
    },
    { scope: modalRootRef, dependencies: [project?.id], revertOnUpdate: true }
  );

  // Directional exit (35-45% shorter than enter, accelerate ease-in)
  const triggerClose = contextSafe(() => {
    const win = gsap.utils.toArray<HTMLElement>(".modal-window")[0];
    if (!project || win?.dataset.closing === "true") return;
    const reduce =
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      document.documentElement.classList.contains("reduced-effects");

    if (reduce) {
      onClose();
      return;
    }

    if (win) win.dataset.closing = "true";
    const exitTl = gsap.timeline({
      onComplete: () => {
        if (win) delete win.dataset.closing;
        onClose();
      },
    });
    exitTl
      .to(".modal-window", {
        autoAlpha: 0,
        y: 16,
        scale: 0.96,
        duration: 0.2,
        ease: "power2.in",
      })
      .to(
        ".modal-backdrop",
        { autoAlpha: 0, duration: 0.18, ease: "power2.in" },
        "<0.03"
      );
  });

  useEffect(() => {
    if (!project) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") triggerClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [project, triggerClose]);

  if (!project) return null;

  return (
    <div ref={modalRootRef}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-project-title"
        onClick={triggerClose}
        className="modal-backdrop fixed inset-0 z-40 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
      >
        <div
          onClick={(e) => e.stopPropagation()}
          className="modal-window project-window-card gsap-will-transform relative w-full max-w-[680px] overflow-visible bg-[#ebe8ed]/95 p-3 sm:p-4"
          style={{ transform: "none" }}
        >
          <div className="modal-clip-follow pointer-events-none absolute -top-6 right-10 z-10 h-12 w-7">
            <Paperclip color={project.clipColor} className="h-full w-full" />
          </div>

          <div className="window-titlebar flex items-center justify-between px-3 py-2.5">
            <WindowControls />
            <span className="text-[12px] font-semibold uppercase tracking-[0.04em] text-[#525252]">
              {project.category} · {project.year}
            </span>
            <button
              type="button"
              onClick={triggerClose}
              aria-label="Close case study"
              className="rounded-full bg-white px-2.5 py-0.5 text-[12px] font-semibold text-[#252525] shadow-sm transition hover:bg-[#e0fd72] active:scale-95"
            >
              Close
            </button>
          </div>

          <div className="modal-stagger mt-2.5 overflow-hidden rounded-[10px] bg-black shadow-md">
            <img
              src={project.image}
              alt={project.title}
              className="aspect-[16/10] w-full object-cover"
            />
          </div>

          <div className="mt-4 space-y-4 px-1 pb-2 text-[#252525]">
            <div className="modal-stagger flex flex-wrap items-center justify-between gap-2">
              <h3
                id="modal-project-title"
                className="text-[24px] font-bold tracking-[-0.03em]"
              >
                {project.title}
              </h3>
              <div className="flex flex-wrap gap-2">
                <span className="rounded-full bg-white px-3 py-1 text-[12px] font-semibold text-[#252525]">
                  {project.category}
                </span>
                <span className="rounded-full bg-[#e5f2fa] px-3 py-1 text-[12px] font-semibold text-[#252525]">
                  {project.stack}
                </span>
                <span className="rounded-full bg-[#f3ea9a] px-3 py-1 text-[12px] font-semibold text-[#252525]">
                  {project.year}
                </span>
              </div>
            </div>

            <p className="modal-stagger text-[15px] leading-[1.55] text-[#525252]">
              {project.summary}
            </p>

            <div className="modal-stagger grid grid-cols-3 gap-2.5">
              {project.metrics.map((m) => (
                <div
                  key={m.label}
                  className="rounded-[10px] border border-white bg-white/85 px-3 py-2.5 text-center"
                >
                  <div className="text-[20px] font-extrabold tracking-[-0.03em] text-[#252525]">
                    {m.value}
                  </div>
                  <div className="text-[12px] font-medium text-[#525252]">
                    {m.label}
                  </div>
                </div>
              ))}
            </div>

            <div className="modal-stagger rounded-[12px] border border-white bg-white/75 p-3.5">
              <div className="mb-2 text-[12px] font-bold uppercase tracking-[0.04em] text-[#525252]">
                Engineering Highlights
              </div>
              <ul className="space-y-1.5 text-[14px] text-[#252525]">
                {project.architecture.map((line) => (
                  <li key={line} className="flex items-start gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#269aed]" />
                    <span>{line}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
