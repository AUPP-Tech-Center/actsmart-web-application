import React from "react";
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
  const generatedId = id || (typeof label === "string" ? label.toLowerCase().replace(/\s+/g, "-") : undefined);

  return (
    <div className={clsx("flex items-start gap-3 py-1.5", className)}>
      <input
        type="checkbox"
        id={generatedId}
        className={clsx(
          "mt-0.5 h-4 w-4 shrink-0 rounded border text-brand-blue focus:ring-brand-blue accent-brand-blue cursor-pointer",
          hasError ? "border-brand-error" : "border-brand-line"
        )}
        {...props}
      />
      <label htmlFor={generatedId} className="text-sm text-brand-body leading-snug cursor-pointer select-none">
        <span className="font-medium text-brand-body">{label}</span>
        {description && <span className="block text-xs text-brand-muted mt-0.5">{description}</span>}
      </label>
    </div>
  );
}
