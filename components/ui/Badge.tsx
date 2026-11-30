import React from "react";
import clsx from "clsx";

interface BadgeProps {
  children: React.ReactNode;
  variant?: "cohort" | "track" | "green" | "blue" | "neutral";
  className?: string;
}

export function Badge({ children, variant = "cohort", className }: BadgeProps) {
  const variantStyles = {
    cohort: "bg-brand-blue text-brand-surface border border-brand-yellow font-bold tracking-wide",
    track: "bg-brand-skyLight text-brand-blue border border-brand-line font-semibold",
    green: "bg-emerald-50 text-brand-green border border-emerald-200 font-semibold",
    blue: "bg-blue-50 text-brand-blue border border-blue-200 font-semibold",
    neutral: "bg-gray-100 text-gray-700 border border-gray-200 font-medium",
  };

  return (
    <span
      className={clsx(
        "inline-flex items-center px-3 py-1 rounded-full text-xs transition-colors",
        variantStyles[variant],
        className
      )}
    >
      {children}
    </span>
  );
}
