import React from "react";
import clsx from "clsx";

interface CardProps {
  children: React.ReactNode;
  className?: string;
  id?: string;
}

export function Card({ children, className, id }: CardProps) {
  return (
    <div
      id={id}
      className={clsx(
        "w-full bg-brand-surface rounded-card border border-brand-line shadow-card p-6 sm:p-10 transition-all",
        className
      )}
    >
      {children}
    </div>
  );
}

export function CardHeader({
  title,
  subtitle,
  children,
  className,
}: {
  title?: React.ReactNode;
  subtitle?: React.ReactNode;
  children?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={clsx("mb-8 pb-6 border-b-2 border-dashed border-brand-line", className)}>
      {title && <h1 className="text-xl sm:text-2xl font-bold text-brand-blue text-center mb-2 leading-snug">{title}</h1>}
      {subtitle && <div className="text-sm text-brand-muted text-center max-w-2xl mx-auto">{subtitle}</div>}
      {children}
    </div>
  );
}

export function SectionGroup({
  title,
  subtitle,
  step,
  children,
  className,
}: {
  title: string;
  subtitle?: string;
  step?: string | number;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section className={clsx("mb-9 pb-8 border-b border-brand-lineLight last:border-b-0 last:pb-0", className)}>
      <div className="flex items-start gap-3 mb-5">
        {step && (
          <span className="flex items-center justify-center w-7 h-7 rounded-full bg-brand-blue text-white text-xs font-bold shrink-0 mt-0.5">
            {step}
          </span>
        )}
        <div>
          <h2 className="text-base sm:text-lg font-bold text-brand-blue uppercase tracking-wide">
            {title}
          </h2>
          {subtitle && <p className="text-xs text-brand-muted mt-0.5">{subtitle}</p>}
        </div>
      </div>
      <div className="space-y-1">{children}</div>
    </section>
  );
}
