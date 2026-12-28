import React from "react";

interface CoastLogoProps {
  className?: string;
  compact?: boolean;
}

export function CoastLogo({ className = "", compact = false }: CoastLogoProps) {
  return (
    <img
      src="/images/coast-logo.png"
      alt="COAST"
      width={960}
      height={682}
      className={`w-auto object-contain select-none ${
        compact ? "h-12" : "h-24 sm:h-28"
      } ${className}`}
    />
  );
}
