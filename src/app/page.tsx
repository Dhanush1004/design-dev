"use client";

import React, { useRef, useState } from "react";
import { flushSync } from "react-dom";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ScrollToPlugin } from "gsap/ScrollToPlugin";
import { Flip } from "gsap/Flip";
import { Draggable } from "gsap/Draggable";
import { InertiaPlugin } from "gsap/InertiaPlugin";
import { SplitText } from "gsap/SplitText";
import { CustomEase } from "gsap/CustomEase";
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";
import { useGSAP } from "@gsap/react";
import {
  FAQS,
  PROJECTS,
  REVIEWS,
  SERVICES,
  STATS_NOTES,
  type ProjectItem,
} from "@/data/siteData";
import {
  CodeStickerIcon,
  FolderStickerIcon,
  HelpStickerIcon,
  Paperclip,
  Pushpin,
  SectionHeading,
  ServiceIcon,
  StarStickerIcon,
  StickerChip,
  WindowControls,
} from "@/components/Graphics";
import { DoodleCanvas, PeekingEyesCanvas } from "@/components/CanvasEffects";
import { HeroSceneShell } from "@/components/HeroSceneShell";
import { Parallax25DCanvas } from "@/components/Parallax25DCanvas";
import { Navbar } from "@/components/Navbar";
import { ArchitectureProcess } from "@/components/ArchitectureProcess";
import { CtaButton } from "@/components/CtaButton";
import { FloatingDock } from "@/components/FloatingDock";
import { ProjectModal } from "@/components/ProjectModal";

gsap.registerPlugin(
  ScrollTrigger,
  ScrollToPlugin,
  Flip,
  Draggable,
  InertiaPlugin,
  SplitText,
  CustomEase,
  DrawSVGPlugin,
  useGSAP
);

const PROJECT_FILTERS = [
  "All",
  "Cloud & Edge",
  "AI & DevTools",
  "Fintech",
] as const;

type ProjectFilter = (typeof PROJECT_FILTERS)[number];

export default function HomePage() {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const heroRef = useRef<HTMLElement | null>(null);

  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(
    null
  );
  const [activeFilter, setActiveFilter] = useState<ProjectFilter>("All");
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);
  const [expandedServiceId, setExpandedServiceId] = useState<string | null>(
    "fullstack"
  );
  const [copiedEmail, setCopiedEmail] = useState(false);

  const { contextSafe } = useGSAP(
    (_, ctxSafe) => {
      gsap.defaults({ duration: 0.65, ease: "power3.out" });
      CustomEase.create("playfulSnap", "0.175, 0.885, 0.32, 1.275");

      const lowEnd = (navigator.hardwareConcurrency ?? 4) <= 2;
      if (lowEnd) {
        document.documentElement.classList.add("reduced-effects");
        return;
      }

      const mm = gsap.matchMedia();

      mm.add(
        {
          isDesktop: "(min-width: 800px)",
          isMobile: "(max-width: 799px)",
          reduceMotion: "(prefers-reduced-motion: reduce)",
        },
        (context) => {
          const { isDesktop, reduceMotion } = context.conditions ?? {
            isDesktop: true,
            isMobile: false,
            reduceMotion: false,
          };

          if (reduceMotion) {
            document.documentElement.classList.add("reduced-effects");
            return;
          }

          // 1. Coordinated Hero Entrance Timeline + SplitText word reveal
          const heroTl = gsap.timeline({
            defaults: { ease: "power3.out" },
          });
          heroTl
            .from(".hero-wordmark", {
              y: -14,
              autoAlpha: 0,
              duration: 0.42,
              clearProps: "transform",
            })
            .from(
              ".hero-pill",
              {
                y: 12,
                scale: 0.95,
                autoAlpha: 0,
                duration: 0.36,
                clearProps: "transform",
              },
              "-=0.28"
            )
            .from(
              ".hero-headline",
              {
                y: 24,
                autoAlpha: 0,
                duration: 0.48,
                clearProps: "transform",
              },
              "-=0.24"
            )
            .from(
              ".hero-sticker-pop",
              {
                scale: 0.78,
                autoAlpha: 0,
                stagger: 0.08,
                duration: 0.34,
                ease: "playfulSnap",
                clearProps: "transform",
              },
              "-=0.28"
            )
            .from(
              ".hero-sub-cta",
              {
                y: 16,
                autoAlpha: 0,
                stagger: 0.06,
                duration: 0.38,
                clearProps: "transform",
              },
              "-=0.24"
            );

          // SplitText with autoSplit on hero subheadline
          const splitSub = SplitText.create(".hero-split-sub", {
            type: "words",
            autoSplit: true,
            onSplit(self) {
              return gsap.from(self.words, {
                y: 12,
                autoAlpha: 0,
                stagger: 0.028,
                duration: 0.36,
                ease: "power3.out",
                clearProps: "transform",
              });
            },
          });

          // Ambient breathing layer
          gsap.to(".hero-ambient-dot", {
            scale: 1.35,
            opacity: 0.65,
            duration: 1.4,
            repeat: -1,
            yoyo: true,
            ease: "sine.inOut",
          });
          gsap.to(".hero-ambient-scroll", {
            y: 4,
            duration: 1.6,
            repeat: -1,
            yoyo: true,
            ease: "sine.inOut",
          });

          const isWideDesktop = window.innerWidth >= 1024;

          // Global top page scroll progress rail
          gsap.to(".scroll-progress-fill", {
            scaleX: 1,
            ease: "none",
            scrollTrigger: {
              trigger: rootRef.current,
              start: "top top",
              end: "bottom bottom",
              scrub: true,
            },
          });

          // 1b. #hero backdrop & hero copy scrubbed exit parallax
          gsap.to(".hero-parallax-bg", {
            yPercent: isDesktop ? 12 : 6,
            ease: "none",
            scrollTrigger: {
              trigger: "#hero",
              start: "top top",
              end: "bottom top",
              scrub: 0.6,
            },
          });

          gsap.to(".hero-scroll-content", {
            y: isDesktop ? -44 : -20,
            scale: isDesktop ? 0.96 : 1,
            autoAlpha: 0.35,
            ease: "none",
            scrollTrigger: {
              trigger: "#hero",
              start: "top top",
              end: "bottom top",
              scrub: 0.6,
            },
          });

          // 2. #about batch reveal + DrawSVG underline + scrubbed doodles + Draggable sticky notes
          gsap.set(".about-reveal", { autoAlpha: 0, y: 24, scale: 0.97 });
          ScrollTrigger.batch(".about-reveal", {
            interval: 0.08,
            batchMax: isDesktop ? 4 : 2,
            start: "top 86%",
            once: true,
            onEnter: (batch) =>
              gsap.to(batch, {
                autoAlpha: 1,
                y: 0,
                scale: 1,
                duration: 0.36,
                stagger: 0.06,
                ease: "playfulSnap",
                overwrite: true,
                clearProps: "transform",
              }),
          });

          gsap.from(".about-draw-underline", {
            drawSVG: 0,
            duration: 0.72,
            ease: "power2.out",
            scrollTrigger: {
              trigger: "#about",
              start: "top 78%",
              once: true,
            },
          });

          gsap.to(".about-doodle-spark", {
            yPercent: -24,
            rotation: 22,
            ease: "none",
            scrollTrigger: {
              trigger: "#about",
              start: "top bottom",
              end: "bottom top",
              scrub: 0.85,
            },
          });

          gsap.to(".about-doodle-wave", {
            yPercent: 22,
            rotation: -12,
            ease: "none",
            scrollTrigger: {
              trigger: "#about",
              start: "top bottom",
              end: "bottom top",
              scrub: 0.85,
            },
          });

          const draggables = isDesktop
            ? Draggable.create(".sticky-note-draggable", {
                type: "x,y",
                bounds: "#about-board",
                inertia: true,
                edgeResistance: 0.65,
                zIndexBoost: true,
              })
            : [];

          // 3. #project backdrop scrub + header drift + Paper-material cards
          gsap.fromTo(
            ".project-parallax-bg",
            { yPercent: isDesktop ? -5 : -2.5 },
            {
              yPercent: isDesktop ? 5 : 2.5,
              ease: "none",
              scrollTrigger: {
                trigger: "#project",
                start: "top bottom",
                end: "bottom top",
                scrub: 0.8,
              },
            }
          );

          gsap.to(".project-header-scrub", {
            y: isDesktop ? -18 : -8,
            ease: "none",
            scrollTrigger: {
              trigger: "#project",
              start: "top bottom",
              end: "bottom top",
              scrub: 0.75,
            },
          });

          gsap.set(".project-reveal", { autoAlpha: 0, y: 26, scale: 0.97 });
          ScrollTrigger.batch(".project-reveal", {
            interval: 0.08,
            batchMax: isDesktop ? 3 : 2,
            start: "top 88%",
            once: true,
            onEnter: (batch) =>
              gsap.to(batch, {
                autoAlpha: 1,
                y: 0,
                scale: 1,
                duration: 0.36,
                stagger: 0.06,
                ease: "playfulSnap",
                overwrite: true,
                clearProps: "transform",
              }),
          });

          // 4. #services pastel bars batch reveal + scrubbed badge roll
          gsap.set(".service-reveal", { autoAlpha: 0, x: isDesktop ? -22 : -14 });
          ScrollTrigger.batch(".service-reveal", {
            interval: 0.08,
            batchMax: 5,
            start: "top 88%",
            once: true,
            onEnter: (batch) =>
              gsap.to(batch, {
                autoAlpha: 1,
                x: 0,
                duration: 0.32,
                stagger: 0.05,
                ease: "power3.out",
                overwrite: true,
                clearProps: "transform",
              }),
          });

          gsap.to(".service-badge-pop", {
            rotation: isDesktop ? 28 : 12,
            ease: "none",
            scrollTrigger: {
              trigger: "#services",
              start: "top bottom",
              end: "bottom top",
              scrub: 0.85,
            },
          });

          // 4b. #process — Desktop pinned horizontal scroll (containerAnimation) / mobile vertical batch
          if (isWideDesktop) {
            const trackEl = document.querySelector<HTMLElement>(".process-track");
            const viewportEl = document.querySelector<HTMLElement>(".process-viewport");
            const getScrollDist = () => {
              if (!trackEl || !viewportEl) return 0;
              return Math.max(0, trackEl.scrollWidth - viewportEl.clientWidth);
            };

            const processHorizTween = gsap.to(".process-track", {
              x: () => -getScrollDist(),
              ease: "none",
              scrollTrigger: {
                trigger: ".process-pin-stage",
                pin: ".process-pin-stage",
                start: "top top+=84",
                end: () => `+=${Math.max(460, getScrollDist() + 220)}`,
                scrub: 0.85,
                pinSpacing: true,
                invalidateOnRefresh: true,
              },
            });

            gsap.to(".process-progress-fill", {
              scaleX: 1,
              ease: "none",
              scrollTrigger: {
                trigger: ".process-pin-stage",
                start: "top top+=84",
                end: () => `+=${Math.max(460, getScrollDist() + 220)}`,
                scrub: 0.85,
                invalidateOnRefresh: true,
              },
            });

            gsap.utils.toArray<HTMLElement>(".process-step-badge").forEach((badge) => {
              gsap.from(badge, {
                scale: 0.72,
                rotation: -12,
                duration: 0.32,
                ease: "back.out(2)",
                clearProps: "transform",
                scrollTrigger: {
                  containerAnimation: processHorizTween,
                  trigger: badge.closest(".process-card") ?? badge,
                  start: "left 85%",
                  toggleActions: "play none none reverse",
                },
              });
            });
          } else {
            gsap.set(".process-reveal", { autoAlpha: 0, y: 22, scale: 0.97 });
            ScrollTrigger.batch(".process-reveal", {
              interval: 0.08,
              batchMax: 2,
              start: "top 88%",
              once: true,
              onEnter: (batch) =>
                gsap.to(batch, {
                  autoAlpha: 1,
                  y: 0,
                  scale: 1,
                  duration: 0.34,
                  stagger: 0.06,
                  ease: "playfulSnap",
                  overwrite: true,
                  clearProps: "transform",
                }),
            });
          }

          // 5. #reviews batch reveal + column depth counter-drift + #faqs batch & orbit scrub
          gsap.set(".review-reveal", { autoAlpha: 0, y: 24, scale: 0.97 });
          ScrollTrigger.batch(".review-reveal", {
            interval: 0.08,
            batchMax: isDesktop ? 3 : 1,
            start: "top 88%",
            once: true,
            onEnter: (batch) =>
              gsap.to(batch, {
                autoAlpha: 1,
                y: 0,
                scale: 1,
                duration: 0.36,
                stagger: 0.07,
                ease: "playfulSnap",
                overwrite: true,
                clearProps: "transform",
              }),
          });

          if (isDesktop) {
            gsap.fromTo(
              ".review-col-odd",
              { y: 18 },
              {
                y: -18,
                ease: "none",
                scrollTrigger: {
                  trigger: "#reviews",
                  start: "top bottom",
                  end: "bottom top",
                  scrub: 0.9,
                },
              }
            );
            gsap.fromTo(
              ".review-col-even",
              { y: -12 },
              {
                y: 18,
                ease: "none",
                scrollTrigger: {
                  trigger: "#reviews",
                  start: "top bottom",
                  end: "bottom top",
                  scrub: 0.9,
                },
              }
            );
          }

          gsap.set(".faq-reveal", { autoAlpha: 0, y: 16 });
          ScrollTrigger.batch(".faq-reveal", {
            interval: 0.08,
            batchMax: 5,
            start: "top 90%",
            once: true,
            onEnter: (batch) =>
              gsap.to(batch, {
                autoAlpha: 1,
                y: 0,
                duration: 0.28,
                stagger: 0.05,
                ease: "power2.out",
                overwrite: true,
                clearProps: "transform",
              }),
          });

          gsap.to(".faq-doodle-spin", {
            rotation: 120,
            yPercent: -16,
            ease: "none",
            scrollTrigger: {
              trigger: "#faqs",
              start: "top bottom",
              end: "bottom top",
              scrub: 1,
            },
          });

          // 6. #footer gentle scrubbed settle + sticker drift
          gsap.fromTo(
            ".footer-card-anim",
            { y: 34, scale: 0.96 },
            {
              y: 0,
              scale: 1,
              ease: "none",
              scrollTrigger: {
                trigger: "#footer",
                start: "top 95%",
                end: "top 35%",
                scrub: 0.85,
              },
            }
          );

          gsap.fromTo(
            ".footer-sticker-float",
            { y: 16 },
            {
              y: -14,
              ease: "none",
              scrollTrigger: {
                trigger: "#footer",
                start: "top bottom",
                end: "bottom bottom",
                scrub: 0.85,
              },
            }
          );

          // Pointer-reactive hero stickers via gsap.quickTo()
          const heroEl = heroRef.current;
          let removeHeroListeners: (() => void) | undefined;

          if (isDesktop && heroEl && ctxSafe) {
            const leftX = gsap.quickTo(".hero-sticker-left", "x", {
              duration: 0.45,
              ease: "power3.out",
            });
            const leftY = gsap.quickTo(".hero-sticker-left", "y", {
              duration: 0.45,
              ease: "power3.out",
            });
            const rightX = gsap.quickTo(".hero-sticker-right", "x", {
              duration: 0.45,
              ease: "power3.out",
            });
            const rightY = gsap.quickTo(".hero-sticker-right", "y", {
              duration: 0.45,
              ease: "power3.out",
            });

            const onHeroPointerMove = ctxSafe((e: PointerEvent) => {
              const rect = heroEl.getBoundingClientRect();
              const nx = (e.clientX - rect.left) / rect.width - 0.5;
              const ny = (e.clientY - rect.top) / rect.height - 0.5;
              leftX(nx * -18);
              leftY(ny * -14);
              rightX(nx * 20);
              rightY(ny * 16);
            });

            const onHeroPointerLeave = ctxSafe(() => {
              leftX(0);
              leftY(0);
              rightX(0);
              rightY(0);
            });

            heroEl.addEventListener("pointermove", onHeroPointerMove, {
              passive: true,
            });
            heroEl.addEventListener("pointerleave", onHeroPointerLeave);

            removeHeroListeners = () => {
              heroEl.removeEventListener("pointermove", onHeroPointerMove);
              heroEl.removeEventListener("pointerleave", onHeroPointerLeave);
            };
          }

          let cancelled = false;
          document.fonts?.ready.then(() => {
            if (!cancelled) ScrollTrigger.refresh();
          });

          return () => {
            cancelled = true;
            removeHeroListeners?.();
            splitSub.revert();
            draggables.forEach((d) => d.kill());
          };
        }
      );
    },
    { scope: rootRef }
  );

  // ScrollToPlugin smooth anchor navigation
  const scrollToSection = contextSafe(
    (e: React.MouseEvent<HTMLAnchorElement>, targetId: string) => {
      e.preventDefault();
      const reduced =
        window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
        document.documentElement.classList.contains("reduced-effects");
      if (reduced) {
        document.querySelector(targetId)?.scrollIntoView();
        return;
      }
      gsap.to(window, {
        duration: 0.78,
        scrollTo: { y: targetId, offsetY: targetId === "#hero" ? 0 : 72 },
        ease: "power3.inOut",
      });
    }
  );

  // Flip layout transition when filtering #project cards
  const handleFilterChange = contextSafe((nextFilter: ProjectFilter) => {
    if (nextFilter === activeFilter) return;
    const reduced =
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      document.documentElement.classList.contains("reduced-effects");

    if (reduced) {
      setActiveFilter(nextFilter);
      return;
    }

    const state = Flip.getState(".project-flip-item");
    flushSync(() => {
      setActiveFilter(nextFilter);
    });
    Flip.from(state, {
      duration: 0.44,
      ease: "power2.inOut",
      scale: true,
      stagger: 0.04,
      absolute: true,
      onEnter: (elements) =>
        gsap.fromTo(
          elements,
          { autoAlpha: 0, scale: 0.88 },
          { autoAlpha: 1, scale: 1, duration: 0.3, ease: "playfulSnap" }
        ),
      onLeave: (elements) =>
        gsap.to(elements, {
          autoAlpha: 0,
          scale: 0.88,
          duration: 0.22,
          ease: "power2.in",
        }),
      onComplete: () => {
        ScrollTrigger.refresh();
      },
    });
  });

  // Context-safe interactive GSAP tween when toggling service rows
  const handleToggleService = contextSafe(
    (serviceId: string, event: React.MouseEvent<HTMLButtonElement>) => {
      const nextId = expandedServiceId === serviceId ? null : serviceId;
      setExpandedServiceId(nextId);
      const badge = event.currentTarget.querySelector(".service-badge-pop");
      const cardEl = event.currentTarget.closest(".service-reveal");
      if (badge) {
        gsap.fromTo(
          badge,
          { scale: 0.82, rotation: -18 },
          {
            scale: 1,
            rotation: 0,
            duration: 0.3,
            ease: "back.out(1.7)",
            clearProps: "transform",
          }
        );
      }
      if (nextId && cardEl) {
        window.requestAnimationFrame(() => {
          const desc = cardEl.querySelector(".service-desc-reveal");
          if (desc) {
            gsap.fromTo(
              desc,
              { y: -6, autoAlpha: 0 },
              { y: 0, autoAlpha: 1, duration: 0.22, ease: "power2.out" }
            );
          }
        });
      }
      window.requestAnimationFrame(() => {
        ScrollTrigger.refresh();
      });
    }
  );

  const handleToggleFaq = contextSafe(
    (idx: number, event: React.MouseEvent<HTMLButtonElement>) => {
      const nextIdx = openFaqIdx === idx ? null : idx;
      setOpenFaqIdx(nextIdx);
      const itemEl = event.currentTarget.closest(".faq-reveal");
      if (nextIdx !== null && itemEl) {
        window.requestAnimationFrame(() => {
          const answer = itemEl.querySelector(".faq-answer-reveal");
          if (answer) {
            gsap.fromTo(
              answer,
              { y: -6, autoAlpha: 0 },
              { y: 0, autoAlpha: 1, duration: 0.22, ease: "power2.out" }
            );
          }
        });
      }
      window.requestAnimationFrame(() => {
        ScrollTrigger.refresh();
      });
    }
  );

  const handleCopyEmail = contextSafe(
    (event: React.MouseEvent<HTMLButtonElement>) => {
      if (typeof navigator !== "undefined" && navigator.clipboard) {
        navigator.clipboard.writeText("hello@dev78.tech").catch(() => {});
      }
      setCopiedEmail(true);
      gsap.fromTo(
        event.currentTarget,
        { scale: 0.92 },
        {
          scale: 1,
          duration: 0.32,
          ease: "back.out(2)",
          clearProps: "transform",
        }
      );
      window.setTimeout(() => setCopiedEmail(false), 2200);
    }
  );

  const visibleProjects =
    activeFilter === "All"
      ? PROJECTS
      : PROJECTS.filter((p) => p.filterGroup === activeFilter);

  return (
    <div ref={rootRef} className="relative min-h-screen w-full overflow-x-clip">
      {/* Global top scroll progress line */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 z-50 h-[3px] bg-transparent"
      >
        <div className="scroll-progress-fill h-full w-full origin-left scale-x-0 bg-gradient-to-r from-[#269aed] via-[#e0fd72] to-[#fd5d5c]" />
      </div>

      {/* Persistent custom eye cursor canvas */}
      <PeekingEyesCanvas />

      {/* Sticky glass navigation */}
      <Navbar onNavigate={scrollToSection} />

      {/* ================= HERO SECTION ================= */}
      <header
        ref={heroRef}
        id="hero"
        className="relative flex min-h-[88svh] flex-col items-center justify-between overflow-hidden px-5 pb-24 pt-24 text-white sm:min-h-[100svh] sm:px-6 sm:pb-28 sm:pt-28"
      >
        <div
          aria-hidden="true"
          className="scenic-backdrop hero-parallax-bg gsap-will-transform pointer-events-none absolute -inset-y-10 inset-x-0"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-white/25 via-white/10 to-[#194e80]/15"
        />

        {/* Lazy-loaded Three.js 3D Diorama (hidden completely on mobile viewports) */}
        <HeroSceneShell />

        {/* Subtle Hero Studio Stamp */}
        <div className="hero-wordmark pointer-events-none relative z-10 text-center">
          <span className="inline-block text-[11px] font-bold uppercase tracking-[0.2em] text-[#141414]/75">
            Interactive 3D &amp; AI Systems Studio
          </span>
        </div>

        {/* Center Hero Composition */}
        <div className="hero-scroll-content gsap-will-transform pointer-events-none relative z-10 mx-auto flex max-w-[980px] flex-col items-center text-center">
          <div className="hero-pill mb-6 inline-flex flex-wrap items-center justify-center gap-2 rounded-full border border-white/75 bg-white/30 px-3.5 py-1.5 text-[11px] font-semibold tracking-[0.02em] text-[#141414] backdrop-blur-md sm:mb-8 sm:gap-2.5 sm:px-4 sm:text-[13px]">
            <span>DEV.78 — TECH STUDIO</span>
            <span className="h-1 w-1 rounded-full bg-[#141414]/40" />
            <span className="inline-flex items-center gap-1.5">
              <span className="hero-ambient-dot h-2 w-2 rounded-full bg-[#34c75a] shadow-[0_0_8px_#34c75a]" />
              Available for Q1 builds
            </span>
          </div>

          <div className="hero-headline relative">
            <div className="hero-sticker-pop hero-sticker-left gsap-will-transform absolute -left-2 -top-9 z-20 hidden sm:block md:-left-10">
              <StickerChip
                label="Full-Stack"
                bgColor="#e5f2fa"
                iconBg="#269aed"
                clipColor="#269aed"
                tilt="-11deg"
                icon={<CodeStickerIcon />}
              />
            </div>

            <div className="hero-sticker-pop hero-sticker-right gsap-will-transform absolute -bottom-8 -right-2 z-20 hidden sm:block md:-right-10">
              <StickerChip
                label="AI Systems"
                bgColor="#f3ea9a"
                iconBg="#b09729"
                clipColor="#fd5d5c"
                tilt="9deg"
                icon={<FolderStickerIcon />}
              />
            </div>

            <h1 className="font-display-hero text-[36px] leading-[0.98] text-[#141414] drop-shadow-[0_4px_20px_rgba(255,255,255,0.45)] sm:text-[58px] lg:text-[80px]">
              CODE THAT MAKES
              <br />
              USERS LOOK TWICE
            </h1>
          </div>

          <p className="font-subhead hero-split-sub mt-5 max-w-[65ch] text-[16px] text-white drop-shadow-[0_2px_12px_rgba(25,78,128,0.34)] sm:mt-7 sm:text-[22px]">
            We engineer resilient web platforms, AI workflows, and tactile
            software products built to ship fast.
          </p>

          <div className="hero-sub-cta pointer-events-auto mt-7 flex flex-wrap items-center justify-center gap-3 sm:mt-8 sm:gap-4">
            <CtaButton
              href="#project"
              label="Explore builds"
              onClick={(e) => scrollToSection(e, "#project")}
            />
            <a
              href="#footer"
              onClick={(e) => scrollToSection(e, "#footer")}
              className="rounded-[12px] border border-white/75 bg-white/15 px-5 py-3 text-[15px] font-semibold text-white backdrop-blur-md transition hover:bg-white/25"
            >
              Start a project
            </a>
          </div>
        </div>

        <div className="hero-sub-cta hero-ambient-scroll pointer-events-none relative z-10 text-[12px] font-semibold uppercase tracking-[0.14em] text-white/85">
          Scroll to explore ↓
        </div>
      </header>

      {/* ================= ABOUT SECTION ================= */}
      <section
        id="about"
        className="graph-paper-bg relative px-5 py-[76px] sm:px-6 sm:py-[115px]"
      >
        <DoodleCanvas
          variant="spark"
          color="#269aed"
          className="about-doodle-spark gsap-will-transform absolute right-8 top-12 opacity-80 sm:right-20"
        />
        <DoodleCanvas
          variant="wave"
          color="#fd5d5c"
          className="about-doodle-wave gsap-will-transform absolute bottom-12 left-6 hidden opacity-75 md:block lg:left-20"
        />
        <span
          aria-hidden="true"
          style={{ fontFamily: "var(--font-script)" }}
          className="pointer-events-none absolute left-10 top-16 hidden select-none text-[26px] text-[#252525]/15 md:block"
        >
          architecture notes v4
        </span>

        <div className="mx-auto flex max-w-[1120px] flex-col items-center">
          <div className="about-reveal flex flex-col items-center">
            <SectionHeading
              title="WE ENGINEER PRODUCTS PEOPLE REMEMBER"
              stickerLabel="About dev.78"
              stickerBg="#e0fd72"
              stickerIconBg="#252525"
              clipColor="#269aed"
              stickerIcon={<CodeStickerIcon />}
            />
            {/* Hand-drawn underline animated via GSAP DrawSVGPlugin */}
            <svg
              className="mt-2 h-5 w-[240px] sm:w-[320px]"
              viewBox="0 0 320 20"
              fill="none"
              aria-hidden="true"
            >
              <path
                className="about-draw-underline"
                d="M6 12C74 4 210 3 314 11"
                stroke="#269aed"
                strokeWidth="4.5"
                strokeLinecap="round"
              />
            </svg>
          </div>

          <p className="font-subhead about-reveal mt-5 max-w-[680px] text-center text-[18px] text-[#525252] sm:text-[24px] lg:text-[28px]">
            dev.78 pairs systems-grade TypeScript, Go, and AI infrastructure
            with playful, human-centered product craft.
          </p>

          <div className="about-reveal mt-8 flex flex-wrap items-center justify-center gap-4">
            <CtaButton
              href="#footer"
              label="Start a project"
              fillClass="bg-[#bbdafe]"
              onClick={(e) => scrollToSection(e, "#footer")}
            />
            <span className="hidden text-[12px] font-semibold uppercase tracking-[0.06em] text-[#949494] md:inline">
              ✦ Drag sticky notes
            </span>
          </div>

          {/* 4 Draggable + Inertia Sticky-Note Stat Cards */}
          <div
            id="about-board"
            className="relative mt-10 grid w-full max-w-[1040px] grid-cols-1 gap-6 py-4 sm:mt-16 sm:grid-cols-2 sm:gap-8 lg:grid-cols-4"
          >
            {STATS_NOTES.map((stat) => (
              <div
                key={stat.label}
                className="about-reveal sticky-note-draggable gsap-will-transform select-none"
              >
                <div
                  style={
                    {
                      transform: `rotate(${stat.tiltDeg}deg)`,
                      "--fold-color": stat.foldColor,
                    } as React.CSSProperties
                  }
                  className="sticky-note-card flex h-full flex-col justify-between p-6 pt-9 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:rotate-0 hover:-translate-y-1.5"
                >
                  <Pushpin className="pointer-events-none absolute -top-4 left-1/2 h-9 w-8 -translate-x-1/2" />
                  <div>
                    <div className="font-section-h1 text-[44px] text-[#252525]">
                      {stat.value}
                    </div>
                    <div className="mt-2 text-[17px] font-bold tracking-[-0.02em] text-[#252525]">
                      {stat.label}
                    </div>
                  </div>
                  <p className="mt-3 text-[13px] font-medium leading-[1.35] text-[#525252]">
                    {stat.sublabel}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ================= #PROJECT SHOWCASE SECTION ================= */}
      <section
        id="project"
        className="relative overflow-hidden bg-[#658db2] px-5 pb-[84px] pt-[76px] sm:px-6 sm:pb-[100px] sm:pt-[96px]"
      >
        <div
          aria-hidden="true"
          className="project-parallax-bg gsap-will-transform pointer-events-none absolute -inset-y-8 inset-x-0"
        >
          <div className="absolute inset-0 bg-[url('/images/bliss-meadow.jpg')] bg-cover bg-[center_64%] saturate-[0.72] brightness-[0.96]" />
          <div
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(180deg, rgba(101, 141, 178, 0.82) 0%, rgba(101, 141, 178, 0.72) 45%, rgba(176, 151, 41, 0.95) 55%, rgba(176, 151, 41, 0.90) 63%, rgba(118, 122, 62, 0.90) 73%, rgba(118, 122, 62, 0.86) 100%)",
            }}
          />
        </div>

        <div className="relative z-10 mx-auto flex max-w-[1380px] flex-col items-center gap-[44px] sm:gap-[56px]">
          <div className="project-reveal project-header-scrub gsap-will-transform flex flex-col items-center gap-6">
            <SectionHeading
              title="PROJECTS THAT TELL STORIES"
              stickerLabel="Projects"
              stickerBg="#e5f2fa"
              stickerIconBg="#269aed"
              clipColor="#269aed"
              stickerIcon={<FolderStickerIcon />}
            />

            {/* GSAP Flip Project Filter Pills */}
            <div
              role="tablist"
              aria-label="Filter projects by category"
              className="inline-flex flex-wrap items-center justify-center gap-1.5 rounded-full border border-white/80 bg-[#ebe8ed]/85 p-1.5 shadow-sm backdrop-blur-md"
            >
              {PROJECT_FILTERS.map((filterName) => {
                const isActive = activeFilter === filterName;
                return (
                  <button
                    key={filterName}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => handleFilterChange(filterName)}
                    className={`rounded-full px-3.5 py-1 text-[13px] font-semibold transition-colors duration-200 ${
                      isActive
                        ? "bg-[#252525] text-white shadow-sm"
                        : "text-[#252525] hover:bg-white/80"
                    }`}
                  >
                    {filterName}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex w-full flex-wrap items-start justify-center gap-x-[36px] gap-y-[44px]">
            {visibleProjects.map((project) => (
              <div
                key={project.id}
                data-flip-id={project.id}
                className="project-reveal project-flip-item gsap-will-transform w-full max-w-[404px] md:w-[calc(50%-18px)] xl:w-[404px]"
              >
                <article
                  style={{ transform: `rotate(${project.tiltDeg}deg)` }}
                  className="project-window-card group relative w-full cursor-pointer p-1.5"
                >
                  <button
                    type="button"
                    onClick={() => setSelectedProject(project)}
                    aria-label={`Open ${project.title} case study`}
                    className="block w-full rounded-[12px] text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#269aed] focus-visible:ring-offset-2"
                  >
                    <Paperclip
                      color={project.clipColor}
                      className="pointer-events-none absolute -top-6 left-1/2 z-20 h-12 w-7 -translate-x-1/2 rotate-[-10deg] transition-transform duration-300 delay-75 ease-[cubic-bezier(0.175,0.885,0.32,1.275)] group-hover:-translate-y-1.5 group-hover:rotate-[-4deg]"
                    />

                    <div className="window-titlebar flex items-center justify-between px-3 py-2">
                      <WindowControls />
                      <span className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#525252] opacity-80">
                        dev.78/{project.id}
                      </span>
                    </div>

                    <div
                      className="relative mt-1.5 overflow-hidden rounded-[8px] bg-black"
                      style={{
                        boxShadow: "0px 2.68px 12.73px 0px rgba(0, 0, 0, 0.24)",
                      }}
                    >
                      <img
                        src={project.image}
                        alt={`${project.title} — ${project.category}`}
                        className={`aspect-[16/10] w-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03] ${
                          project.id === "nodekit"
                            ? "hue-rotate-[-10deg] saturate-[0.82] brightness-[0.9] contrast-[1.04]"
                            : project.id === "pulsecloud"
                              ? "hue-rotate-[-14deg] saturate-[0.72] brightness-[0.95]"
                              : project.id === "gridos"
                                ? "saturate-[0.7] brightness-[1.07]"
                                : ""
                        }`}
                      />
                      {(project.id === "pulsecloud" ||
                        project.id === "kinetix") && (
                        <Parallax25DCanvas
                          containerId={`parallax-${project.id}`}
                          variant={project.id}
                        />
                      )}
                      {project.id === "nodekit" && (
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 bg-[#be9ca3]/30 mix-blend-multiply"
                        />
                      )}
                      {(project.id === "pulsecloud" ||
                        project.id === "orbitpay") && (
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 bg-[#be9ca3]/14 mix-blend-multiply"
                        />
                      )}
                    </div>

                    <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 px-2 pb-1.5 pt-1">
                      <h3 className="text-[18px] font-semibold leading-none tracking-[-1px] text-[#252525]">
                        {project.title}
                      </h3>
                      <div className="flex flex-wrap items-center gap-1.5 text-[13px] font-medium tracking-[-0.2px] text-[#252525]">
                        <span className="rounded-[66.98px] bg-white/75 px-[8.04px] py-[5.36px]">
                          {project.category}
                        </span>
                        <span className="rounded-[66.98px] bg-white/75 px-[8.04px] py-[5.36px]">
                          {project.stack}
                        </span>
                        <span className="rounded-[66.98px] bg-white/75 px-[8.04px] py-[5.36px]">
                          {project.year}
                        </span>
                      </div>
                    </div>
                  </button>
                </article>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ================= SERVICES SECTION ================= */}
      <section
        id="services"
        className="graph-paper-bg relative px-5 py-[76px] sm:px-6 sm:py-[115px]"
      >
        <div className="mx-auto flex max-w-[920px] flex-col items-center gap-12 sm:gap-16">
          <div className="service-reveal">
            <SectionHeading
              title="WHERE WE CAN HELP YOU"
              stickerLabel="Services"
              stickerBg="#fedcdd"
              stickerIconBg="#fd5d5c"
              clipColor="#fac900"
              stickerIcon={<CodeStickerIcon />}
            />
          </div>

          <div className="flex w-full flex-col gap-5">
            {SERVICES.map((service) => {
              const isExpanded = expandedServiceId === service.id;
              return (
                <div
                  key={service.id}
                  style={{
                    backgroundColor: service.bgColor,
                    boxShadow: "var(--shadow-brutal)",
                  }}
                  className="service-reveal gsap-will-transform overflow-hidden rounded-[12px] border border-white/80 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5"
                >
                  <button
                    type="button"
                    onClick={(e) => handleToggleService(service.id, e)}
                    aria-expanded={isExpanded}
                    className="flex min-h-[89px] w-full items-center justify-between gap-4 px-6 py-4 text-left sm:px-8"
                  >
                    <div>
                      <h3 className="text-[20px] font-bold tracking-[-0.03em] text-[#252525] sm:text-[24px]">
                        {service.title}
                      </h3>
                      {isExpanded && (
                        <p className="service-desc-reveal mt-1.5 max-w-[660px] text-[15px] font-medium leading-[1.45] text-[#2b2e1d]">
                          {service.description}
                        </p>
                      )}
                    </div>
                    <span
                      style={{
                        backgroundColor: service.badgeColor,
                        boxShadow: "-2px 3px 2px rgba(0, 0, 0, 0.18)",
                      }}
                      className="service-badge-pop flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-2 border-white text-white"
                    >
                      <ServiceIcon name={service.icon} />
                    </span>
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ================= ENGINEERING PROCESS SECTION ================= */}
      <ArchitectureProcess />

      {/* ================= REVIEWS SECTION ================= */}
      <section
        id="reviews"
        className="graph-paper-bg relative px-5 py-[76px] sm:px-6 sm:py-[115px]"
      >
        <DoodleCanvas
          variant="orbit"
          color="#b09729"
          className="absolute right-8 top-14 hidden opacity-85 md:block lg:right-24"
        />

        <div className="mx-auto flex max-w-[1160px] flex-col items-center gap-16">
          <div className="review-reveal">
            <SectionHeading
              title="CLIENTS LIKED THE CODE"
              stickerLabel="Reviews"
              stickerBg="#f3ea9a"
              stickerIconBg="#b09729"
              clipColor="#269aed"
              stickerIcon={<StarStickerIcon />}
            />
          </div>

          <div className="grid w-full grid-cols-1 gap-8 md:grid-cols-3">
            {REVIEWS.map((review, reviewIdx) => (
              <div
                key={review.author}
                className={`review-reveal gsap-will-transform ${
                  reviewIdx % 2 === 0 ? "review-col-odd" : "review-col-even"
                }`}
              >
                <blockquote
                  style={{
                    backgroundColor: review.bgColor,
                    transform: `rotate(${review.tiltDeg}deg)`,
                    boxShadow: "var(--shadow-med)",
                  }}
                  className="relative flex h-full flex-col justify-between rounded-[16px] border-[1.34px] border-white p-7 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:rotate-0 hover:-translate-y-1.5"
                >
                  <div className="mb-4 flex items-center justify-between">
                    <span className="rounded-full bg-[#252525]/5 px-3 py-1 text-[12px] font-semibold text-[#525252]">
                      {review.tag}
                    </span>
                    <div
                      className="flex gap-0.5 text-[#fac900]"
                      aria-label="5 stars"
                    >
                      {"★★★★★"}
                    </div>
                  </div>

                  <p className="text-[16px] font-medium leading-[1.55] text-[#252525]">
                    “{review.quote}”
                  </p>

                  <footer className="mt-6 border-t border-[#252525]/10 pt-4">
                    <div className="text-[16px] font-bold text-[#252525]">
                      {review.author}
                    </div>
                    <div className="text-[13px] font-medium text-[#525252]">
                      {review.role}
                    </div>
                  </footer>
                </blockquote>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ================= FAQS SECTION ================= */}
      <section
        id="faqs"
        className="graph-paper-bg relative px-5 py-[76px] sm:px-6 sm:py-[115px]"
      >
        <DoodleCanvas
          variant="orbit"
          color="#269aed"
          className="faq-doodle-spin gsap-will-transform pointer-events-none absolute left-8 top-14 hidden opacity-70 md:block lg:left-20"
        />
        <div className="mx-auto flex max-w-[840px] flex-col items-center gap-12 sm:gap-16">
          <div className="faq-reveal">
            <SectionHeading
              title="ANSWERS BEFORE WE START"
              stickerLabel="FAQs"
              stickerBg="#c7f8d9"
              stickerIconBg="#34c75a"
              clipColor="#fd5d5c"
              stickerIcon={<HelpStickerIcon />}
            />
          </div>

          <div className="flex w-full flex-col gap-3.5">
            {FAQS.map((faq, idx) => {
              const isOpen = openFaqIdx === idx;
              return (
                <div
                  key={faq.question}
                  className="faq-reveal overflow-hidden rounded-[12px] border border-white/80 bg-[#fedcdd] shadow-[0_2px_8px_rgba(0,0,0,0.04)]"
                >
                  <button
                    type="button"
                    onClick={(e) => handleToggleFaq(idx, e)}
                    aria-expanded={isOpen}
                    className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left text-[17px] font-bold tracking-[-0.02em] text-[#252525] sm:text-[18px]"
                  >
                    <span>{faq.question}</span>
                    <span
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white text-[18px] font-bold text-[#252525] transition-transform duration-200 ease-[cubic-bezier(0.175,0.885,0.32,1.275)] ${
                        isOpen ? "rotate-45" : ""
                      }`}
                    >
                      +
                    </span>
                  </button>
                  {isOpen && (
                    <div className="faq-answer-reveal px-6 pb-5 text-[15px] font-medium leading-[1.55] text-[#2b2e1d]">
                      {faq.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ================= FOOTER SECTION ================= */}
      <footer
        id="footer"
        className="bg-[#f3ea9a] px-4 pb-28 pt-4 sm:px-6 sm:pb-32 sm:pt-6 lg:px-8 lg:pt-8"
      >
        <div className="scenic-backdrop footer-card-anim gsap-will-transform relative mx-auto flex min-h-[620px] max-w-[1380px] flex-col justify-between overflow-hidden rounded-[24px] border-2 border-white/80 p-6 text-white shadow-xl sm:p-10 lg:p-12">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-black/15"
          />

          <div className="relative z-10 flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2.5">
              <a
                href="https://github.com"
                target="_blank"
                rel="noreferrer"
                className="rounded-full border border-white/70 bg-white/20 px-4 py-2 text-[13px] font-semibold text-white backdrop-blur-md transition hover:bg-white hover:text-[#252525]"
              >
                GitHub
              </a>
              <a
                href="https://x.com"
                target="_blank"
                rel="noreferrer"
                className="rounded-full border border-white/70 bg-white/20 px-4 py-2 text-[13px] font-semibold text-white backdrop-blur-md transition hover:bg-white hover:text-[#252525]"
              >
                X / Twitter
              </a>
              <button
                type="button"
                onClick={handleCopyEmail}
                className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-[13px] font-semibold backdrop-blur-md transition-colors duration-200 ${
                  copiedEmail
                    ? "border-white bg-[#34c75a] text-white shadow-[0_4px_14px_rgba(52,199,90,0.4)]"
                    : "border-white/70 bg-white/20 text-white hover:bg-white hover:text-[#252525]"
                }`}
              >
                {copiedEmail && (
                  <svg
                    className="h-3.5 w-3.5"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M5 13l4 4L19 7" />
                  </svg>
                )}
                <span>
                  {copiedEmail ? "Copied hello@dev78.tech!" : "hello@dev78.tech"}
                </span>
              </button>
            </div>

            <CtaButton
              href="mailto:hello@dev78.tech?subject=New%20Build%20with%20dev.78"
              label="Let's chat"
              fillClass="bg-[#e0fd72]"
            />
          </div>

          <div className="relative z-10 my-14 flex flex-col items-center text-center">
            <p className="font-subhead mb-4 text-[18px] text-white/95 sm:text-[22px]">
              Have a product roadmap or ambitious tech build?
            </p>
            <h2 className="font-display-hero max-w-[820px] text-[36px] text-white drop-shadow-[0_4px_20px_rgba(0,0,0,0.2)] sm:text-[54px] lg:text-[68px]">
              LET&apos;S BUILD SOMETHING MEMORABLE
            </h2>

            <div className="footer-sticker-float gsap-will-transform mt-8 flex flex-wrap items-center justify-center gap-4">
              <StickerChip
                label="Full-Stack"
                bgColor="#e5f2fa"
                iconBg="#269aed"
                clipColor="#269aed"
                tilt="-6deg"
                icon={<CodeStickerIcon />}
              />
              <StickerChip
                label="AI Systems"
                bgColor="#fedcdd"
                iconBg="#fd5d5c"
                clipColor="#fac900"
                tilt="4deg"
                icon={<FolderStickerIcon />}
              />
              <StickerChip
                label="Cloud Infra"
                bgColor="#c7f8d9"
                iconBg="#34c75a"
                clipColor="#269aed"
                tilt="-5deg"
                icon={<StarStickerIcon />}
              />
            </div>
          </div>

          <div className="relative z-10 flex flex-wrap items-center justify-between gap-4 border-t border-white/35 pt-6">
            <div className="font-display-hero text-[28px] text-white sm:text-[36px]">
              DEV.78<sup className="ml-0.5 text-[14px]">®</sup>
            </div>

            <div className="flex flex-wrap items-center gap-5 text-[12px] font-bold tracking-[0.06em] text-white">
              <a
                href="#about"
                onClick={(e) => scrollToSection(e, "#about")}
                className="hover:underline"
              >
                ABOUT
              </a>
              <a
                href="#services"
                onClick={(e) => scrollToSection(e, "#services")}
                className="hover:underline"
              >
                SERVICES
              </a>
              <a
                href="#project"
                onClick={(e) => scrollToSection(e, "#project")}
                className="hover:underline"
              >
                PROJECTS
              </a>
              <a
                href="#reviews"
                onClick={(e) => scrollToSection(e, "#reviews")}
                className="hover:underline"
              >
                REVIEWS
              </a>
              <a
                href="#faqs"
                onClick={(e) => scrollToSection(e, "#faqs")}
                className="hover:underline"
              >
                FAQS
              </a>
              <a href="mailto:hello@dev78.tech" className="hover:underline">
                CONTACT
              </a>
            </div>
          </div>
        </div>
      </footer>

      {/* Fixed Bottom Frosted macOS Dock */}
      <FloatingDock />

      {/* Interactive Project Case-Study Modal */}
      <ProjectModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
      />
    </div>
  );
}
