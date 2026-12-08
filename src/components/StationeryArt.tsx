import React from "react";
import type { ProductArtworkKind, ThemeArtworkKind } from "@/lib/types";

interface ProductArtProps {
  kind: ProductArtworkKind;
  accentHex?: string;
  bgHex?: string;
  label?: string;
  className?: string;
}

export function ProductArtwork({
  kind,
  accentHex = "#4A5D44",
  bgHex = "#EFEAE0",
  label,
  className = "w-full h-48",
}: ProductArtProps) {
  return (
    <div
      className={`relative overflow-hidden rounded-[4px] border border-[#DDD5C7] flex items-center justify-center ${className}`}
      style={{ backgroundColor: bgHex }}
    >
      <svg
        viewBox="0 0 240 160"
        className="w-full h-full max-w-[260px]"
        role="img"
        aria-label={label ? `Ilustrasi contoh ${label}` : "Ilustrasi contoh produk"}
      >
        {kind === "notebook" && (
          <g>
            <rect
              x="66"
              y="22"
              width="108"
              height="118"
              rx="4"
              fill="#FAF7F2"
              stroke="#231F1D"
              strokeWidth="1.5"
            />
            <rect
              x="58"
              y="18"
              width="108"
              height="118"
              rx="4"
              fill={accentHex}
              stroke="#231F1D"
              strokeWidth="1.5"
            />
            <line
              x1="74"
              y1="18"
              x2="74"
              y2="136"
              stroke="#FAF7F2"
              strokeWidth="1.5"
              strokeOpacity="0.45"
            />
            <rect
              x="92"
              y="44"
              width="52"
              height="24"
              rx="2"
              fill="#FAF7F2"
              stroke="#231F1D"
              strokeWidth="1"
            />
            <line x1="100" y1="54" x2="136" y2="54" stroke="#231F1D" strokeWidth="1.5" />
            <line x1="104" y1="60" x2="132" y2="60" stroke="#5C544B" strokeWidth="1" />
            <path d="M148 136v14l-5-4-5 4v-14" fill="#A93B2A" stroke="#231F1D" strokeWidth="1" />
          </g>
        )}

        {kind === "stickers" && (
          <g>
            <rect
              x="54"
              y="20"
              width="88"
              height="116"
              rx="4"
              fill="#FFFFFF"
              stroke="#231F1D"
              strokeWidth="1.4"
              transform="rotate(-4 98 78)"
            />
            <rect
              x="94"
              y="26"
              width="88"
              height="116"
              rx="4"
              fill="#FAF7F2"
              stroke="#231F1D"
              strokeWidth="1.4"
              transform="rotate(3 138 84)"
            />
            <circle cx="122" cy="60" r="14" fill={accentHex} fillOpacity="0.88" stroke="#231F1D" strokeWidth="1.2" />
            <rect x="144" y="48" width="24" height="22" rx="3" fill="#E3C7B8" stroke="#231F1D" strokeWidth="1.2" />
            <path d="M112 96c8-14 22-14 28 0-8 10-20 10-28 0z" fill="#335443" stroke="#231F1D" strokeWidth="1.2" />
            <rect x="142" y="92" width="26" height="12" rx="6" fill="#A93B2A" fillOpacity="0.8" stroke="#231F1D" strokeWidth="1.1" />
            <rect x="114" y="114" width="52" height="12" rx="2" fill="#E8DFCE" stroke="#231F1D" strokeWidth="1.1" />
          </g>
        )}

        {kind === "washi" && (
          <g>
            <circle cx="96" cy="84" r="36" fill={accentHex} stroke="#231F1D" strokeWidth="1.5" />
            <circle cx="96" cy="84" r="15" fill="#FAF7F2" stroke="#231F1D" strokeWidth="1.4" />
            <circle cx="146" cy="68" r="28" fill="#C9A292" stroke="#231F1D" strokeWidth="1.5" />
            <circle cx="146" cy="68" r="12" fill="#FAF7F2" stroke="#231F1D" strokeWidth="1.4" />
            <path
              d="M52 126h136l-6 12H58l-6-12z"
              fill="#FFFFFF"
              stroke="#231F1D"
              strokeWidth="1.3"
            />
            <line x1="72" y1="132" x2="168" y2="132" stroke={accentHex} strokeWidth="3" strokeDasharray="6 4" />
          </g>
        )}

        {kind === "pen_set" && (
          <g>
            {[0, 1, 2, 3].map((idx) => {
              const x = 76 + idx * 24;
              const shades = [accentHex, "#A93B2A", "#8A5800", "#335443"];
              return (
                <g key={idx}>
                  <rect
                    x={x}
                    y={28 + (idx % 2) * 8}
                    width="12"
                    height="94"
                    rx="3"
                    fill={shades[idx]}
                    stroke="#231F1D"
                    strokeWidth="1.3"
                  />
                  <polygon
                    points={`${x},${28 + (idx % 2) * 8} ${x + 6},${16 + (idx % 2) * 8} ${x + 12},${28 + (idx % 2) * 8}`}
                    fill="#FAF7F2"
                    stroke="#231F1D"
                    strokeWidth="1.2"
                  />
                  <rect
                    x={x + 2}
                    y={44 + (idx % 2) * 8}
                    width="8"
                    height="26"
                    fill="#FAF7F2"
                    fillOpacity="0.85"
                  />
                </g>
              );
            })}
          </g>
        )}

        {kind === "planner" && (
          <g>
            <rect
              x="44"
              y="26"
              width="152"
              height="108"
              rx="4"
              fill="#FFFFFF"
              stroke="#231F1D"
              strokeWidth="1.5"
            />
            <line x1="120" y1="26" x2="120" y2="134" stroke="#231F1D" strokeWidth="1.5" />
            <rect x="54" y="38" width="54" height="14" fill={accentHex} fillOpacity="0.18" />
            <line x1="54" y1="62" x2="108" y2="62" stroke="#7A7065" strokeWidth="1.2" />
            <line x1="54" y1="78" x2="108" y2="78" stroke="#7A7065" strokeWidth="1.2" />
            <line x1="54" y1="94" x2="108" y2="94" stroke="#7A7065" strokeWidth="1.2" />
            <line x1="54" y1="110" x2="108" y2="110" stroke="#7A7065" strokeWidth="1.2" />
            <rect x="132" y="38" width="52" height="22" rx="2" stroke="#231F1D" strokeWidth="1.2" fill="#FAF7F2" />
            <rect x="132" y="68" width="52" height="22" rx="2" stroke="#231F1D" strokeWidth="1.2" fill="#FAF7F2" />
            <rect x="132" y="98" width="52" height="22" rx="2" stroke="#231F1D" strokeWidth="1.2" fill={accentHex} fillOpacity="0.16" />
          </g>
        )}

        {kind === "craft_kit" && (
          <g>
            <rect
              x="52"
              y="34"
              width="102"
              height="92"
              rx="4"
              fill="#FAF7F2"
              stroke="#231F1D"
              strokeWidth="1.5"
            />
            <rect
              x="64"
              y="46"
              width="50"
              height="66"
              rx="2"
              fill={accentHex}
              fillOpacity="0.22"
              stroke="#231F1D"
              strokeWidth="1.2"
            />
            <circle cx="158" cy="96" r="24" fill="#A93B2A" stroke="#231F1D" strokeWidth="1.5" />
            <circle cx="158" cy="96" r="14" fill="none" stroke="#FAF7F2" strokeWidth="1.2" strokeDasharray="3 2" />
            <rect x="128" y="42" width="52" height="16" rx="2" fill="#FFFFFF" stroke="#231F1D" strokeWidth="1.2" />
          </g>
        )}
      </svg>
      <span className="pointer-events-none absolute bottom-2 right-2 rounded-[4px] bg-[#FAF7F2]/90 px-1.5 py-0.5 text-[10px] font-medium text-[#5C544B] border border-[#DDD5C7]">
        Contoh visual
      </span>
    </div>
  );
}

export function BundleArtwork({
  accentHex = "#8C4250",
  bgHex = "#F9F1F3",
  label,
  className = "w-full h-48",
}: {
  accentHex?: string;
  bgHex?: string;
  label?: string;
  className?: string;
}) {
  return (
    <div
      className={`relative overflow-hidden rounded-[4px] border border-[#DDD5C7] flex items-center justify-center ${className}`}
      style={{ backgroundColor: bgHex }}
    >
      <svg
        viewBox="0 0 260 160"
        className="w-full h-full max-w-[270px]"
        role="img"
        aria-label={label ? `Ilustrasi paket bundle ${label}` : "Ilustrasi paket bundle"}
      >
        <rect
          x="36"
          y="36"
          width="188"
          height="98"
          rx="5"
          fill="#FAF7F2"
          stroke="#231F1D"
          strokeWidth="1.5"
        />
        <rect
          x="48"
          y="48"
          width="64"
          height="74"
          rx="3"
          fill={accentHex}
          stroke="#231F1D"
          strokeWidth="1.3"
        />
        <rect
          x="122"
          y="48"
          width="42"
          height="48"
          rx="3"
          fill="#FFFFFF"
          stroke="#231F1D"
          strokeWidth="1.3"
        />
        <circle cx="143" cy="72" r="11" fill="#A93B2A" fillOpacity="0.82" stroke="#231F1D" strokeWidth="1.1" />
        <circle cx="192" cy="68" r="18" fill="#335443" stroke="#231F1D" strokeWidth="1.3" />
        <circle cx="192" cy="68" r="7" fill="#FAF7F2" stroke="#231F1D" strokeWidth="1.1" />
        <rect x="122" y="104" width="90" height="16" rx="3" fill="#E9E0D1" stroke="#231F1D" strokeWidth="1.2" />
        <line x1="36" y1="36" x2="224" y2="36" stroke="#231F1D" strokeWidth="1.5" />
        <rect x="108" y="24" width="44" height="18" rx="3" fill="#A93B2A" stroke="#231F1D" strokeWidth="1.2" />
        <line x1="118" y1="33" x2="142" y2="33" stroke="#FFFFFF" strokeWidth="1.6" />
      </svg>
      <span className="pointer-events-none absolute bottom-2 right-2 rounded-[4px] bg-[#FAF7F2]/90 px-1.5 py-0.5 text-[10px] font-medium text-[#5C544B] border border-[#DDD5C7]">
        Contoh paket
      </span>
    </div>
  );
}

export function ThemeMotifBackdrop({
  artwork,
  accent,
  ink,
}: {
  artwork: ThemeArtworkKind;
  accent: string;
  ink: string;
}) {
  return (
    <svg
      viewBox="0 0 120 80"
      className="w-24 h-16 shrink-0"
      aria-hidden="true"
    >
      {artwork === "cottagecore" && (
        <g stroke={ink} strokeWidth="1.4" fill="none">
          <path d="M24 68c0-24 14-42 36-50" />
          <path d="M40 44c-10-4-16-12-16-20 10 2 18 8 16 20z" fill={accent} fillOpacity="0.25" />
          <path d="M48 34c10-2 18-10 20-18-10 0-18 6-20 18z" fill={accent} fillOpacity="0.25" />
          <circle cx="88" cy="52" r="14" fill={accent} fillOpacity="0.18" />
        </g>
      )}
      {artwork === "pastel_dream" && (
        <g stroke={ink} strokeWidth="1.4" fill="none">
          <path d="M22 54h64a12 12 0 0 0-4-23 18 18 0 0 0-34-4 14 14 0 0 0-26 27z" fill={accent} fillOpacity="0.18" />
          <rect x="68" y="42" width="32" height="22" rx="4" fill="#FFFFFF" fillOpacity="0.7" />
        </g>
      )}
      {artwork === "dark_academia" && (
        <g stroke={ink} strokeWidth="1.4" fill="none">
          <rect x="20" y="16" width="34" height="48" rx="2" fill={accent} fillOpacity="0.35" />
          <rect x="54" y="22" width="26" height="42" rx="2" />
          <circle cx="96" cy="46" r="12" fill={accent} fillOpacity="0.55" />
        </g>
      )}
      {artwork === "minimalist" && (
        <g stroke={ink} strokeWidth="1.2" fill="none">
          <rect x="20" y="14" width="80" height="52" rx="2" />
          <line x1="20" y1="30" x2="100" y2="30" />
          <line x1="56" y1="14" x2="56" y2="66" />
          <rect x="64" y="38" width="26" height="18" fill={accent} fillOpacity="0.15" />
        </g>
      )}
      {artwork === "botanical" && (
        <g stroke={ink} strokeWidth="1.4" fill="none">
          <path d="M58 68V14" />
          <path d="M58 52c-16 0-24-10-26-20 12 0 22 6 26 20z" fill={accent} fillOpacity="0.24" />
          <path d="M58 38c16 0 24-10 26-20-12 0-22 6-26 20z" fill={accent} fillOpacity="0.24" />
        </g>
      )}
      {artwork === "retro_vintage" && (
        <g stroke={ink} strokeWidth="1.4" fill="none">
          <rect x="18" y="20" width="66" height="44" rx="2" strokeDasharray="4 2" />
          <circle cx="88" cy="34" r="14" fill={accent} fillOpacity="0.22" />
          <line x1="28" y1="36" x2="64" y2="36" />
          <line x1="28" y1="46" x2="54" y2="46" />
        </g>
      )}
    </svg>
  );
}
