import React from "react";

interface CoastLogoProps {
  className?: string;
  compact?: boolean;
}

export function CoastLogo({ className = "", compact = false }: CoastLogoProps) {
  if (compact) {
    return (
      <span className={`inline-flex items-center gap-2.5 ${className}`}>
        <svg
          width="36"
          height="36"
          viewBox="0 0 64 64"
          fill="none"
          aria-hidden="true"
          className="shrink-0"
        >
          <path
            d="M11 26 A22 22 0 0 1 53 26"
            stroke="#5C1E2B"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <path
            d="M15 44 A22 22 0 0 0 49 44"
            stroke="#5C1E2B"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <path
            d="M20 23 C25 19, 30 25, 35 21 C39 18, 42 21, 45 23"
            stroke="#4D3423"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
          <path
            d="M18 26 C24 22, 29 27, 35 24 C40 21, 43 24, 46 25"
            stroke="#786557"
            strokeWidth="1.1"
            strokeLinecap="round"
          />
          <text
            x="32"
            y="38"
            textAnchor="middle"
            fill="#4D3423"
            fontSize="14"
            fontFamily="Georgia, serif"
            letterSpacing="2"
            fontWeight="600"
          >
            COAST
          </text>
        </svg>
        <span className="font-serif-display text-2xl font-semibold tracking-[0.14em] text-[#4D3423]">
          COAST
        </span>
      </span>
    );
  }

  return (
    <div className={`inline-flex flex-col items-center ${className}`}>
      <svg
        width="176"
        height="112"
        viewBox="0 0 220 140"
        fill="none"
        aria-label="COAST emblem"
      >
        <path
          d="M44 58 A68 68 0 0 1 176 58"
          stroke="#5C1E2B"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <path
          d="M52 104 A68 68 0 0 0 168 104"
          stroke="#5C1E2B"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <path
          d="M78 44 C90 36, 102 48, 114 40 C124 34, 134 42, 144 45"
          stroke="#4D3423"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
        <path
          d="M74 49 C88 42, 101 52, 115 45 C126 40, 136 47, 148 49"
          stroke="#786557"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
        <text
          x="110"
          y="88"
          textAnchor="middle"
          fill="#4D3423"
          fontSize="36"
          fontFamily="Georgia, serif"
          letterSpacing="6"
          fontWeight="500"
        >
          COAST
        </text>
      </svg>
    </div>
  );
}
