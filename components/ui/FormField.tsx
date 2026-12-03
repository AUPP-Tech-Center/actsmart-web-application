import React from "react";
import clsx from "clsx";
import { twMerge } from "tailwind-merge";

interface FormFieldProps {
  label: string;
  htmlFor?: string;
  asFieldset?: boolean;
  required?: boolean;
  optional?: boolean;
  description?: React.ReactNode;
  error?: string;
  className?: string;
  children: React.ReactNode;
  maxWords?: number;
  currentWords?: number;
}

export function FormField({
  label,
  htmlFor,
  asFieldset = false,
  required,
  optional,
  description,
  error,
  className,
  children,
  maxWords,
  currentWords,
}: FormFieldProps) {
  const headerContent = (
    <div className="flex items-baseline justify-between gap-2 w-full">
      <span className="text-sm font-bold text-brand-blue inline-flex items-baseline gap-1 flex-wrap">
        <span>{label}</span>
        {required && (
          <span className="text-brand-error text-base leading-none" aria-hidden="true">
            *
          </span>
        )}
        {optional && (
          <span className="text-xs font-normal text-brand-muted">(Optional)</span>
        )}
      </span>
      {maxWords !== undefined && currentWords !== undefined && (
        <span
          className={clsx(
            "text-xs font-medium tabular-nums shrink-0",
            currentWords > maxWords ? "text-brand-error font-bold" : "text-brand-muted"
          )}
        >
          {currentWords} / {maxWords} words
        </span>
      )}
    </div>
  );

  if (asFieldset) {
    return (
      <fieldset className={twMerge(clsx("flex flex-col gap-1.5 mb-5 border-0 p-0 m-0 min-w-0", className))}>
        <legend className="w-full p-0 mb-1">{headerContent}</legend>
        {description && (
          <div className="text-xs text-brand-muted leading-relaxed -mt-0.5 mb-1">
            {description}
          </div>
        )}
        {children}
        {error && (
          <p role="alert" className="text-xs font-medium text-brand-error flex items-center gap-1 mt-1">
            <svg className="w-3.5 h-3.5 shrink-0" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
              <path
                fillRule="evenodd"
                d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z"
                clipRule="evenodd"
              />
            </svg>
            <span>{error}</span>
          </p>
        )}
      </fieldset>
    );
  }

  return (
    <div className={twMerge(clsx("form-field-subgrid mb-5", className))}>
      <div className="flex flex-col gap-1 min-w-0">
        <div className="flex items-baseline justify-between gap-2">
          <label
            htmlFor={htmlFor}
            className="text-sm font-bold text-brand-blue inline-flex items-baseline gap-1 flex-wrap"
          >
            <span>{label}</span>
            {required && (
              <span className="text-brand-error text-base leading-none" aria-hidden="true">
                *
              </span>
            )}
            {optional && (
              <span className="text-xs font-normal text-brand-muted">(Optional)</span>
            )}
          </label>
          {maxWords !== undefined && currentWords !== undefined && (
            <span
              className={clsx(
                "text-xs font-medium tabular-nums shrink-0",
                currentWords > maxWords ? "text-brand-error font-bold" : "text-brand-muted"
              )}
            >
              {currentWords} / {maxWords} words
            </span>
          )}
        </div>

        {description && (
          <div className="text-xs text-brand-muted leading-relaxed">{description}</div>
        )}
      </div>

      <div className="flex flex-col gap-1.5 min-w-0">
        {children}

        {error && (
          <p role="alert" className="text-xs font-medium text-brand-error flex items-center gap-1">
            <svg className="w-3.5 h-3.5 shrink-0" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
              <path
                fillRule="evenodd"
                d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z"
                clipRule="evenodd"
              />
            </svg>
            <span>{error}</span>
          </p>
        )}
      </div>
    </div>
  );
}
