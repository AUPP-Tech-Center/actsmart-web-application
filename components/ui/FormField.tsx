import React from "react";
import clsx from "clsx";

interface FormFieldProps {
  label: string;
  required?: boolean;
  optional?: boolean;
  description?: string;
  error?: string;
  className?: string;
  children: React.ReactNode;
  maxWords?: number;
  currentWords?: number;
}

export function FormField({
  label,
  required,
  optional,
  description,
  error,
  className,
  children,
  maxWords,
  currentWords,
}: FormFieldProps) {
  return (
    <div className={clsx("flex flex-col gap-1.5 mb-5", className)}>
      <div className="flex items-baseline justify-between gap-2">
        <label className="text-sm font-bold text-brand-blue flex items-center gap-1">
          {label}
          {required && <span className="text-brand-error text-base leading-none">*</span>}
          {optional && <span className="text-xs font-normal text-brand-muted">(Optional)</span>}
        </label>
        {maxWords !== undefined && currentWords !== undefined && (
          <span
            className={clsx(
              "text-xs font-medium tabular-nums",
              currentWords > maxWords ? "text-brand-error font-bold" : "text-brand-muted"
            )}
          >
            {currentWords} / {maxWords} words
          </span>
        )}
      </div>

      {description && <p className="text-xs text-brand-muted leading-relaxed -mt-0.5">{description}</p>}

      {children}

      {error && (
        <p className="text-xs font-medium text-brand-error flex items-center gap-1 animate-fadeIn">
          <svg className="w-3.5 h-3.5 shrink-0" viewBox="0 0 20 20" fill="currentColor">
            <path
              fillRule="evenodd"
              d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z"
              clipRule="evenodd"
            />
          </svg>
          {error}
        </p>
      )}
    </div>
  );
}
