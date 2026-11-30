import React, { useId } from "react";
import clsx from "clsx";

interface CheckboxProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: React.ReactNode;
  description?: string;
  hasError?: boolean;
}

export function Checkbox({
  label,
  description,
  hasError,
  className,
  id,
  ...props
}: CheckboxProps) {
  const reactId = useId();
  const generatedId = id || reactId;

  return (
    <div className={clsx("flex items-start gap-3 py-1.5", className)}>
      <input
        type="checkbox"
        id={generatedId}
        aria-invalid={hasError ? "true" : undefined}
        className={clsx(
          "mt-0.5 h-4 w-4 shrink-0 rounded border text-brand-blue accent-brand-blue cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue",
          hasError ? "border-brand-error" : "border-brand-line"
        )}
        {...props}
      />
      <label
        htmlFor={generatedId}
        className="text-sm text-brand-body leading-snug cursor-pointer select-none"
      >
        <span className="font-medium text-brand-body">{label}</span>
        {description && (
          <span className="block text-xs text-brand-muted mt-0.5">{description}</span>
        )}
      </label>
    </div>
  );
}
