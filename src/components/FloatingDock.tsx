"use client";

import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollToPlugin } from "gsap/ScrollToPlugin";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollToPlugin, useGSAP);

const DOCK_ITEMS = [
  { id: "about", label: "About", href: "#about" },
  { id: "project", label: "Projects", href: "#project" },
  { id: "services", label: "Services", href: "#services" },
  { id: "footer", label: "Contact", href: "#footer" },
] as const;

export function FloatingDock() {
  const dockRef = useRef<HTMLElement | null>(null);
  const [activeId, setActiveId] = useState<string>("project");

  useEffect(() => {
    const sections = DOCK_ITEMS.map((item) =>
      document.getElementById(item.id)
    ).filter((el): el is HTMLElement => Boolean(el));

    if (sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveId(entry.target.id);
          }
        }
      },
      { rootMargin: "-35% 0px -45% 0px", threshold: 0.05 }
    );

    sections.forEach((sec) => observer.observe(sec));
    return () => observer.disconnect();
  }, []);

  const { contextSafe } = useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        if (document.documentElement.classList.contains("reduced-effects")) {
          return;
        }
        gsap.to(".dock-notif-badge", {
          scale: 1.14,
          duration: 1.3,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
        });
      });
    },
    { scope: dockRef }
  );

  // MacOS magnification wave across neighboring dock icons
  const handleIconHover = contextSafe((hoverIdx: number | null) => {
    if (
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      document.documentElement.classList.contains("reduced-effects")
    ) {
      return;
    }
    const icons = gsap.utils.toArray<HTMLElement>(".dock-icon-btn");
    if (icons.length === 0) return;

    icons.forEach((el, idx) => {
      if (hoverIdx === null) {
        gsap.to(el, {
          y: 0,
          scale: 1,
          duration: 0.22,
          ease: "power2.out",
          overwrite: "auto",
        });
      } else {
        const dist = Math.abs(idx - hoverIdx);
        const y = dist === 0 ? -8 : dist === 1 ? -3 : 0;
        const scale = dist === 0 ? 1.16 : dist === 1 ? 1.06 : 1;
        gsap.to(el, {
          y,
          scale,
          duration: 0.16,
          ease: "back.out(1.7)",
          overwrite: "auto",
        });
      }
    });
  });

  // ScrollToPlugin navigation + tactile click press
  const handleIconPress = contextSafe(
    (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
      e.preventDefault();
      const reduced =
        window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
        document.documentElement.classList.contains("reduced-effects");

      if (!reduced) {
        gsap.fromTo(
          e.currentTarget,
          { scale: 0.92 },
          {
            scale: 1.12,
            duration: 0.22,
            ease: "back.out(2)",
            overwrite: "auto",
          }
        );
        gsap.to(window, {
          duration: 0.72,
          scrollTo: { y: href, offsetY: href === "#hero" ? 0 : 72 },
          ease: "power3.inOut",
        });
      } else {
        document.querySelector(href)?.scrollIntoView();
      }
    }
  );

  return (
    <nav
      ref={dockRef}
      aria-label="Quick section dock"
      onMouseLeave={() => handleIconHover(null)}
      className="floating-dock fixed bottom-4 left-1/2 z-30 flex h-[64px] w-[240px] -translate-x-1/2 items-center justify-between px-1.5 sm:bottom-6 sm:h-[72px] sm:w-[264px] sm:px-2"
    >
      {/* About glossy avatar icon */}
      <a
        href="#about"
        title="About dev.78"
        aria-label="About dev.78"
        onMouseEnter={() => handleIconHover(0)}
        onClick={(e) => handleIconPress(e, "#about")}
        className="dock-icon-btn gsap-will-transform group relative flex h-[48px] w-[48px] items-center justify-center rounded-[13px] sm:h-[56px] sm:w-[56px]"
      >
        <div
          className="flex h-full w-full items-center justify-center rounded-[13px] border border-white/70 shadow-md"
          style={{
            background: "linear-gradient(180deg, #f3f1ff 0%, #cfc9ff 100%)",
          }}
        >
          <svg className="h-8 w-8" viewBox="0 0 36 36" fill="none">
            <circle cx="18" cy="18" r="13" fill="#8b7ef8" />
            <circle cx="18" cy="14" r="4.5" fill="#ffffff" />
            <path
              d="M9.5 27c1.8-4 5-6 8.5-6s6.7 2 8.5 6"
              fill="#ffffff"
            />
          </svg>
        </div>
        {activeId === "about" && (
          <span className="absolute -bottom-1.5 h-1.5 w-1.5 rounded-full bg-[#252525] transition-transform duration-200" />
        )}
      </a>

      {/* Projects glossy camera/window icon */}
      <a
        href="#project"
        title="Projects"
        aria-label="Projects"
        onMouseEnter={() => handleIconHover(1)}
        onClick={(e) => handleIconPress(e, "#project")}
        className="dock-icon-btn gsap-will-transform group relative flex h-[48px] w-[48px] items-center justify-center rounded-[13px] sm:h-[56px] sm:w-[56px]"
      >
        <div
          className="flex h-full w-full items-center justify-center rounded-[13px] border border-white/70 shadow-md"
          style={{
            background: "linear-gradient(180deg, #ffffff 0%, #dfe7f6 100%)",
          }}
        >
          <svg className="h-9 w-9" viewBox="0 0 36 36" fill="none">
            <rect x="6" y="10" width="24" height="17" rx="4" fill="#6b8ad8" />
            <path d="M13 10l2-3h6l2 3H13z" fill="#8da8e8" />
            <circle cx="18" cy="18.5" r="5.5" fill="#ffffff" />
            <circle cx="18" cy="18.5" r="3.5" fill="#4f6ec4" />
          </svg>
        </div>
        {activeId === "project" && (
          <span className="absolute -bottom-1.5 h-1.5 w-1.5 rounded-full bg-[#252525] transition-transform duration-200" />
        )}
      </a>

      {/* Services glossy star icon */}
      <a
        href="#services"
        title="Services"
        aria-label="Services"
        onMouseEnter={() => handleIconHover(2)}
        onClick={(e) => handleIconPress(e, "#services")}
        className="dock-icon-btn gsap-will-transform group relative flex h-[48px] w-[48px] items-center justify-center rounded-[13px] sm:h-[56px] sm:w-[56px]"
      >
        <div
          className="flex h-full w-full items-center justify-center rounded-[13px] border border-white/70 shadow-md"
          style={{
            background: "linear-gradient(180deg, #fffdf9 0%, #ffe9d6 100%)",
          }}
        >
          <svg className="h-9 w-9" viewBox="0 0 36 36" fill="none">
            <defs>
              <linearGradient
                id="dockStar"
                x1="6"
                y1="6"
                x2="30"
                y2="30"
                gradientUnits="userSpaceOnUse"
              >
                <stop stopColor="#ffd43b" />
                <stop offset="1" stopColor="#ff5d5d" />
              </linearGradient>
            </defs>
            <path
              d="M18 5l3.9 7.9 8.7 1.3-6.3 6.1 1.5 8.7L18 24.9 10.2 29l1.5-8.7-6.3-6.1 8.7-1.3L18 5z"
              fill="url(#dockStar)"
            />
          </svg>
        </div>
        {activeId === "services" && (
          <span className="absolute -bottom-1.5 h-1.5 w-1.5 rounded-full bg-[#252525] transition-transform duration-200" />
        )}
      </a>

      {/* Contact glossy message icon with notification pill */}
      <a
        href="#footer"
        title="Contact dev.78"
        aria-label="Contact dev.78"
        onMouseEnter={() => handleIconHover(3)}
        onClick={(e) => handleIconPress(e, "#footer")}
        className="dock-icon-btn gsap-will-transform group relative flex h-[48px] w-[48px] items-center justify-center rounded-[13px] sm:h-[56px] sm:w-[56px]"
      >
        <div
          className="flex h-full w-full items-center justify-center rounded-[13px] border border-white/70 shadow-md"
          style={{
            background: "linear-gradient(180deg, #ffffff 0%, #dbeeff 100%)",
          }}
        >
          <svg className="h-9 w-9" viewBox="0 0 36 36" fill="none">
            <path
              d="M18 7C11.37 7 6 11.4 6 16.8c0 2.9 1.55 5.5 4.02 7.3L9 29l4.82-2.2c1.3.4 2.72.6 4.18.6 6.63 0 12-4.4 12-9.8C30 11.4 24.63 7 18 7z"
              fill="#269aed"
            />
            <circle cx="13.5" cy="17" r="1.4" fill="#ffffff" />
            <circle cx="18" cy="17" r="1.4" fill="#ffffff" />
            <circle cx="22.5" cy="17" r="1.4" fill="#ffffff" />
          </svg>
        </div>
        <span className="dock-notif-badge absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full border-2 border-white bg-[#fd5d5c] text-[10px] font-bold text-white shadow">
          1
        </span>
        {activeId === "footer" && (
          <span className="absolute -bottom-1.5 h-1.5 w-1.5 rounded-full bg-[#252525] transition-transform duration-200" />
        )}
      </a>
    </nav>
  );
}
