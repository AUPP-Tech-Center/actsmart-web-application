import React, { useId } from "react";
import clsx from "clsx";

export interface RadioOption {
  value: string;
  label: string;
  sublabel?: string;
  badge?: string;
  disabled?: boolean;
}

interface RadioGroupProps {
  name: string;
  options: (string | RadioOption)[];
  value: string;
  onChange: (val: string) => void;
  layout?: "vertical" | "horizontal" | "cards";
  hasError?: boolean;
}

export function RadioGroup({
  name,
  options,
  value,
  onChange,
  layout = "vertical",
  hasError,
}: RadioGroupProps) {
  const groupId = useId();

  return (
    <div
      className={clsx(
        "gap-2.5",
        layout === "horizontal"
          ? "flex flex-wrap items-center gap-x-5 gap-y-2"
          : layout === "cards"
          ? "grid grid-cols-1 sm:grid-cols-2 gap-3"
          : "flex flex-col"
      )}
    >
      {options.map((opt, idx) => {
        const optValue = typeof opt === "string" ? opt : opt.value;
        const optLabel = typeof opt === "string" ? opt : opt.label;
        const optSublabel = typeof opt === "string" ? undefined : opt.sublabel;
        const optBadge = typeof opt === "string" ? undefined : opt.badge;
        const disabled = typeof opt === "string" ? false : opt.disabled;
        const isSelected = value === optValue;
        const inputId = `${groupId}-${idx}`;

        if (layout === "cards") {
          return (
            <label
              key={optValue}
              htmlFor={inputId}
              className={clsx(
                "relative flex items-start gap-3 p-3.5 rounded-xl border text-sm cursor-pointer transition-colors",
                disabled && "opacity-50 cursor-not-allowed",
                isSelected
                  ? "border-brand-blue bg-brand-skyLight/60"
                  : "border-brand-line bg-brand-surface hover:border-gray-300",
                hasError && "border-brand-error"
              )}
            >
              <input
                id={inputId}
                type="radio"
                name={name}
                value={optValue}
                checked={isSelected}
                disabled={disabled}
                aria-invalid={hasError ? "true" : undefined}
                onChange={() => onChange(optValue)}
                className="mt-0.5 text-brand-blue h-4 w-4 shrink-0 accent-brand-blue focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue"
              />
              <div className="flex-1">
                <div className="flex items-center justify-between gap-2">
                  <span className={clsx("font-semibold", isSelected ? "text-brand-blue" : "text-brand-body")}>
                    {optLabel}
                  </span>
                  {optBadge && (
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-brand-skyLight text-brand-blue border border-brand-line">
                      {optBadge}
                    </span>
                  )}
                </div>
                {optSublabel && (
                  <p className="text-xs text-brand-muted mt-0.5 leading-relaxed">{optSublabel}</p>
                )}
              </div>
            </label>
          );
        }

        return (
          <label
            key={optValue}
            htmlFor={inputId}
            className={clsx(
              "flex items-start gap-2.5 text-sm cursor-pointer py-1 select-none",
              disabled && "opacity-50 cursor-not-allowed"
            )}
          >
            <input
              id={inputId}
              type="radio"
              name={name}
              value={optValue}
              checked={isSelected}
              disabled={disabled}
              aria-invalid={hasError ? "true" : undefined}
              onChange={() => onChange(optValue)}
              className="mt-0.5 text-brand-blue h-4 w-4 shrink-0 accent-brand-blue focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue"
            />
            <div>
              <span className={clsx("font-medium", isSelected ? "text-brand-blue" : "text-brand-body")}>
                {optLabel}
              </span>
              {optSublabel && (
                <span className="block text-xs text-brand-muted mt-0.5">{optSublabel}</span>
              )}
            </div>
          </label>
        );
      })}
    </div>
  );
}
