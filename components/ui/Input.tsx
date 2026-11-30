import React, { forwardRef } from "react";
import clsx from "clsx";

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  hasError?: boolean;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, hasError, ...props }, ref) => {
    return (
      <input
        ref={ref}
        aria-invalid={hasError ? "true" : undefined}
        className={clsx(
          "w-full px-3.5 py-2.5 bg-brand-surface rounded-lg text-sm text-brand-body placeholder:text-gray-400",
          "border transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2",
          hasError
            ? "border-brand-error focus-visible:ring-brand-error/25"
            : "border-brand-line hover:border-gray-300 focus-visible:border-brand-blue focus-visible:ring-brand-blue/20",
          className
        )}
        {...props}
      />
    );
  }
);
Input.displayName = "Input";
