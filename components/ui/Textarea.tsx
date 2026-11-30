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
        className={clsx(
          "w-full px-3.5 py-2.5 bg-brand-surface rounded-lg text-sm text-brand-body placeholder:text-gray-400",
          "border transition-all duration-150 outline-none resize-y",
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
Textarea.displayName = "Textarea";
