import React from "react";
import { cn } from "@/lib/utils";

/**
 * Custom geometric Philippine Notarial Seal mark (sunburst + precision inner ring).
 * Replaces generic Lucide shield icons for an unmistakable institutional brand identity.
 */
export function NotarialSealMark({
  className,
  variant = "ink",
}: {
  className?: string;
  variant?: "ink" | "brass" | "light";
}) {
  const strokeColor =
    variant === "brass"
      ? "#9A7B2C"
      : variant === "light"
      ? "#FFFFFF"
      : "#0B1220";

  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn("h-8 w-8", className)}
      aria-hidden="true"
    >
      {/* Scalloped outer dry-seal ring */}
      <circle
        cx="20"
        cy="20"
        r="17.5"
        stroke={strokeColor}
        strokeWidth="1.25"
        strokeDasharray="2.5 2.5"
      />
      <circle cx="20" cy="20" r="14" stroke={strokeColor} strokeWidth="1.5" />
      <circle
        cx="20"
        cy="20"
        r="10.5"
        stroke={strokeColor}
        strokeWidth="0.75"
        strokeOpacity="0.55"
      />
      {/* Stylized balanced scales / monogram S */}
      <path
        d="M20 11.5V28.5M14.5 16H25.5M15.5 24.5C17 26 23 26 24.5 24.5"
        stroke={strokeColor}
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <circle cx="20" cy="11.5" r="1.4" fill={strokeColor} />
    </svg>
  );
}
