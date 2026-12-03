"use client";

import React, { useEffect, useState } from "react";

const NAV_LINKS = [
  { id: "about", label: "About", href: "#about" },
  { id: "project", label: "Builds", href: "#project" },
  { id: "services", label: "Services", href: "#services" },
  { id: "process", label: "Process", href: "#process" },
  { id: "faqs", label: "FAQs", href: "#faqs" },
] as const;

export function Navbar({
  onNavigate,
}: {
  onNavigate: (
    event: React.MouseEvent<HTMLAnchorElement>,
    targetId: string
  ) => void;
}) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 36);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const handleLinkClick = (
    event: React.MouseEvent<HTMLAnchorElement>,
    targetId: string
  ) => {
    setMobileOpen(false);
    onNavigate(event, targetId);
  };

  return (
    <nav
      aria-label="Primary navigation"
      className="pointer-events-none fixed inset-x-0 top-4 z-40 px-4 sm:px-6"
    >
      <div
        className={`pointer-events-auto mx-auto flex max-w-[960px] items-center justify-between rounded-full border transition-all duration-300 ${
          scrolled
            ? "border-white/90 bg-[#faf9fb]/88 px-4 py-2 text-[#141414] shadow-[0_14px_34px_rgba(38,154,237,0.16)] backdrop-blur-xl"
            : "border-white/80 bg-white/55 px-4 py-2 text-[#141414] shadow-[0_12px_30px_rgba(25,78,128,0.12)] backdrop-blur-md"
        }`}
      >
        <a
          href="#hero"
          onClick={(e) => handleLinkClick(e, "#hero")}
          className="font-display-hero inline-flex items-baseline gap-0.5 rounded-full px-2 py-1 text-[18px] tracking-[-0.04em] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#269aed] sm:text-[20px]"
        >
          DEV.78<sup className="text-[10px] font-bold">®</sup>
        </a>

        <div className="hidden items-center gap-1 md:flex">
          {NAV_LINKS.map((item) => (
            <a
              key={item.id}
              href={item.href}
              onClick={(e) => handleLinkClick(e, item.href)}
              className={`rounded-full px-3.5 py-1.5 text-[13px] font-semibold tracking-[-0.01em] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#269aed] ${
                scrolled
                  ? "text-[#141414]/80 hover:bg-[#269aed]/10 hover:text-[#141414]"
                  : "text-[#141414]/85 hover:bg-white/60 hover:text-[#141414]"
              }`}
            >
              {item.label}
            </a>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <a
            href="#footer"
            onClick={(e) => handleLinkClick(e, "#footer")}
            className={`hidden rounded-full px-4 py-1.5 text-[13px] font-bold tracking-[-0.01em] transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#269aed] sm:inline-flex ${
              scrolled
                ? "bg-[#269aed] text-white shadow-[0_6px_18px_rgba(38,154,237,0.32)] hover:bg-[#1e87d6]"
                : "bg-[#141414] text-white shadow-[0_8px_20px_rgba(25,78,128,0.18)] hover:bg-[#252525]"
            }`}
          >
            Start a build
          </a>

          <button
            type="button"
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
            onClick={() => setMobileOpen((prev) => !prev)}
            className={`inline-flex h-9 w-9 items-center justify-center rounded-full border transition-colors md:hidden ${
              scrolled
                ? "border-[#252525]/15 bg-white text-[#141414]"
                : "border-white/85 bg-white/75 text-[#141414]"
            }`}
          >
            <svg
              viewBox="0 0 20 20"
              fill="none"
              className="h-4 w-4"
              aria-hidden="true"
            >
              {mobileOpen ? (
                <path
                  d="M5 5L15 15M15 5L5 15"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              ) : (
                <path
                  d="M3.5 6H16.5M3.5 10H16.5M3.5 14H16.5"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              )}
            </svg>
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="pointer-events-auto mx-auto mt-2 max-w-[960px] rounded-[20px] border border-white/85 bg-[#faf9fb]/95 p-3 text-[#252525] shadow-[0_18px_40px_rgba(38,154,237,0.18)] backdrop-blur-xl md:hidden">
          <div className="flex flex-col gap-1">
            {NAV_LINKS.map((item) => (
              <a
                key={item.id}
                href={item.href}
                onClick={(e) => handleLinkClick(e, item.href)}
                className="rounded-[12px] px-3.5 py-2.5 text-[14px] font-semibold text-[#252525] transition-colors hover:bg-[#269aed]/10"
              >
                {item.label}
              </a>
            ))}
            <a
              href="#footer"
              onClick={(e) => handleLinkClick(e, "#footer")}
              className="mt-1 rounded-[12px] bg-[#269aed] px-3.5 py-2.5 text-center text-[14px] font-bold text-white shadow-[0_6px_16px_rgba(38,154,237,0.28)]"
            >
              Start a build
            </a>
          </div>
        </div>
      )}
    </nav>
  );
}
