"use client";

import React, { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP);

export function CtaButton({
  href = "#footer",
  label,
  fillClass = "bg-[#e0fd72]",
  onClick,
}: {
  href?: string;
  label: string;
  fillClass?: string;
  onClick?: (e: React.MouseEvent<HTMLAnchorElement>) => void;
}) {
  const btnRef = useRef<HTMLAnchorElement | null>(null);
  const { contextSafe } = useGSAP({ scope: btnRef });

  const reduced = () =>
    typeof window !== "undefined" &&
    (window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      document.documentElement.classList.contains("reduced-effects"));

  const handlePointerDown = contextSafe((el: HTMLAnchorElement) => {
    if (reduced()) return;
    // Playful button press: anticipation + squash
    gsap.to(el, {
      scaleX: 1.03,
      scaleY: 0.94,
      y: 2,
      duration: 0.09,
      ease: "power2.out",
      overwrite: "auto",
    });
  });

  const handlePointerUp = contextSafe((el: HTMLAnchorElement) => {
    if (reduced()) return;
    // Follow-through overshoot settle
    gsap.to(el, {
      scaleX: 1,
      scaleY: 1,
      y: -2,
      duration: 0.24,
      ease: "back.out(2.2)",
      overwrite: "auto",
    });
  });

  const handlePointerLeave = contextSafe((el: HTMLAnchorElement) => {
    if (reduced()) return;
    gsap.to(el, {
      scaleX: 1,
      scaleY: 1,
      y: 0,
      duration: 0.2,
      ease: "power2.out",
      overwrite: "auto",
    });
  });

  return (
    <a
      ref={btnRef}
      href={href}
      onClick={onClick}
      onPointerDown={(e) => handlePointerDown(e.currentTarget)}
      onPointerUp={(e) => handlePointerUp(e.currentTarget)}
      onPointerLeave={(e) => handlePointerLeave(e.currentTarget)}
      style={{ boxShadow: "var(--shadow-cta)" }}
      className="gsap-will-transform group relative inline-flex items-center gap-2.5 overflow-hidden rounded-[12px] bg-white px-6 py-3 text-[15px] font-semibold tracking-[-0.2px] text-[#252525] transition-shadow duration-200 hover:-translate-y-0.5 hover:shadow-[0_10px_18px_rgba(0,0,0,0.18)]"
    >
      <span
        aria-hidden="true"
        className={`cta-circle-fill pointer-events-none absolute left-1/2 top-1/2 h-[360px] w-[360px] -translate-x-1/2 -translate-y-1/2 scale-0 rounded-full transition-transform duration-300 ease-[cubic-bezier(0.2,0,0,1)] group-hover:scale-100 ${fillClass}`}
      />
      <span className="relative z-10">{label}</span>
      <svg
        className="relative z-10 h-4 w-4 transition-transform duration-200 ease-[cubic-bezier(0.175,0.885,0.32,1.275)] group-hover:translate-x-1 group-active:translate-y-0.5"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M5 12h14M13 5l7 7-7 7" />
      </svg>
    </a>
  );
}
