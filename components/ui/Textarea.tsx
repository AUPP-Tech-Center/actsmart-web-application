import React, { forwardRef } from "react";
import clsx from "clsx";

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  hasError?: boolean;
}

export function countWords(text: string): number {
  if (!text) return 0;
  return text.trim().split(/\s+/).filter(Boolean).length;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, hasError, rows = 3, ...props }, ref) => {
    return (
      <textarea
        ref={ref}
        rows={rows}
        aria-invalid={hasError ? "true" : undefined}
        className={clsx(
          "w-full px-3.5 py-2.5 bg-brand-surface rounded-lg text-sm text-brand-body placeholder:text-gray-400",
          "border transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 resize-y",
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
Textarea.displayName = "Textarea";
