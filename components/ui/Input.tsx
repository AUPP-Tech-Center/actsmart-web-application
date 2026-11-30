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
        className={clsx(
          "w-full px-3.5 py-2.5 bg-brand-surface rounded-lg text-sm text-brand-body placeholder:text-gray-400",
          "border transition-all duration-150 outline-none",
          hasError
            ? "border-brand-error focus:ring-2 focus:ring-brand-error/20"
            : "border-brand-line hover:border-gray-300 focus:border-brand-blue focus:ring-3 focus:ring-brand-blue/10",
          className
        )}
        {...props}
      />
    );
  }
);
Input.displayName = "Input";
