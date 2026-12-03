import React from "react";

export function Paperclip({
  color = "#269aed",
  className = "",
}: {
  color?: string;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 36 62"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M11 45V16C11 9.92487 15.9249 5 22 5C28.0751 5 33 9.92487 33 16V44C33 52.2843 26.2843 59 18 59C9.71573 59 3 52.2843 3 44V19"
        stroke="rgba(0,0,0,0.2)"
        strokeWidth="4.2"
        strokeLinecap="round"
        transform="translate(1.5, 2)"
      />
      <path
        d="M11 45V16C11 9.92487 15.9249 5 22 5C28.0751 5 33 9.92487 33 16V44C33 52.2843 26.2843 59 18 59C9.71573 59 3 52.2843 3 44V19"
        stroke={color}
        strokeWidth="3.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function Pushpin({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 36"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <ellipse cx="17" cy="29" rx="6" ry="3" fill="rgba(0,0,0,0.18)" />
      <path d="M16 20L15 30" stroke="#949494" strokeWidth="2.4" strokeLinecap="round" />
      <circle cx="16" cy="14" r="9.5" fill="#e14746" />
      <circle cx="16" cy="12" r="8" fill="#fd5d5c" />
      <circle cx="13" cy="9" r="3.2" fill="#ffa3a2" opacity="0.85" />
    </svg>
  );
}

export function WindowControls() {
  return (
    <div className="flex items-center gap-1.5" aria-hidden="true">
      <span className="h-[10px] w-[10px] rounded-full bg-[#ebc0c2] inline-block" />
      <span className="h-[10px] w-[10px] rounded-[2px] bg-[#a1c5ed] inline-block" />
      <svg className="h-[11px] w-[11px]" viewBox="0 0 12 12" fill="none">
        <path d="M6 1.2L11 10.5H1L6 1.2Z" fill="#e8da74" />
      </svg>
    </div>
  );
}

export function StickerChip({
  label,
  bgColor = "#e5f2fa",
  iconBg = "#269aed",
  clipColor = "#269aed",
  tilt = "-12deg",
  icon,
  className = "",
}: {
  label: string;
  bgColor?: string;
  iconBg?: string;
  clipColor?: string;
  tilt?: string;
  icon: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      style={{
        backgroundColor: bgColor,
        transform: `rotate(${tilt})`,
        boxShadow: "0px 0px 10px 0px rgba(0, 0, 0, 0.04)",
      }}
      className={`relative inline-flex items-center gap-2 rounded-[7.44px] py-1.5 pl-2 pr-3.5 text-[14px] font-semibold tracking-[-0.2px] text-[#252525] select-none ${className}`}
    >
      <span
        style={{
          backgroundColor: iconBg,
          boxShadow: "-2px 3px 2px 0px rgba(0, 0, 0, 0.24)",
        }}
        className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-[1.7px] border-white text-white"
      >
        {icon}
      </span>
      <span className="whitespace-nowrap">{label}</span>
      <Paperclip
        color={clipColor}
        className="pointer-events-none absolute -top-3 right-1.5 h-6 w-4 rotate-[24deg]"
      />
    </div>
  );
}

export function SectionHeading({
  title,
  stickerLabel,
  stickerBg = "#e5f2fa",
  stickerIconBg = "#269aed",
  clipColor = "#269aed",
  stickerIcon,
  textColor = "text-[#252525]",
}: {
  title: string;
  stickerLabel: string;
  stickerBg?: string;
  stickerIconBg?: string;
  clipColor?: string;
  stickerIcon: React.ReactNode;
  textColor?: string;
}) {
  return (
    <div className="relative mx-auto flex max-w-[680px] flex-col items-center px-4 text-center">
      <div className="relative inline-block pt-4">
        <div className="absolute -left-6 -top-1 z-10 sm:-left-10">
          <StickerChip
            label={stickerLabel}
            bgColor={stickerBg}
            iconBg={stickerIconBg}
            clipColor={clipColor}
            tilt="-18deg"
            icon={stickerIcon}
          />
        </div>
        <h2
          className={`font-section-h1 text-[28px] sm:text-[38px] lg:text-[48px] ${textColor}`}
        >
          {title}
        </h2>
      </div>
    </div>
  );
}

export function ServiceIcon({
  name,
}: {
  name: "globe" | "spark" | "cloud" | "layers" | "cpu";
}) {
  switch (name) {
    case "globe":
      return (
        <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="9" />
          <path d="M3.6 9h16.8M3.6 15h16.8M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" />
        </svg>
      );
    case "spark":
      return (
        <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 3l2.2 5.8L20 11l-5.8 2.2L12 19l-2.2-5.8L4 11l5.8-2.2L12 3z" />
        </svg>
      );
    case "cloud":
      return (
        <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M7 18h10a4 4 0 0 0 .8-7.9A5.5 5.5 0 0 0 7.2 8.7 4 4 0 0 0 7 18z" />
        </svg>
      );
    case "layers":
      return (
        <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 3l9 5-9 5-9-5 9-5z" />
          <path d="M3 13l9 5 9-5" />
          <path d="M3 17l9 5 9-5" />
        </svg>
      );
    case "cpu":
      return (
        <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <rect x="6" y="6" width="12" height="12" rx="2" />
          <rect x="9.5" y="9.5" width="5" height="5" />
          <path d="M9 3v3M15 3v3M9 18v3M15 18v3M3 9h3M3 15h3M18 9h3M18 15h3" />
        </svg>
      );
  }
}

export function FolderStickerIcon() {
  return (
    <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7z" />
    </svg>
  );
}

export function CodeStickerIcon() {
  return (
    <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M8 9l-4 3 4 3M16 9l4 3-4 3M13 6l-2 12" />
    </svg>
  );
}

export function StarStickerIcon() {
  return (
    <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 2.5l2.8 5.7 6.2.9-4.5 4.4 1.1 6.2L12 16.8 6.4 19.7l1.1-6.2L3 9.1l6.2-.9L12 2.5z" />
    </svg>
  );
}

export function HelpStickerIcon() {
  return (
    <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="9" />
      <path d="M9.5 9.5a2.5 2.5 0 0 1 4.8.8c0 1.7-2.3 2.1-2.3 3.7" />
      <circle cx="12" cy="17.2" r="0.7" fill="currentColor" />
    </svg>
  );
}
