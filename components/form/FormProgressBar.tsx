"use client";

import React, { useEffect, useState } from "react";
import clsx from "clsx";

export interface ProgressStep {
  id: string;
  number: number;
  shortLabel: string;
  title: string;
}

interface FormProgressBarProps {
  steps: ProgressStep[];
  accent?: "blue" | "green";
}

export function FormProgressBar({ steps, accent = "green" }: FormProgressBarProps) {
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    if (steps.length === 0) return;

    let rafId = 0;

    const computeActiveStep = () => {
      rafId = 0;
      const headerEl = document.querySelector("header");
      const headerBottom = headerEl ? headerEl.getBoundingClientRect().bottom : 120;
      const triggerY = headerBottom + 96;

      // If scrolled to the very bottom of the page, highlight the final section
      const docEl = document.documentElement;
      const atBottom =
        window.innerHeight + window.scrollY >= docEl.scrollHeight - 48;
      if (atBottom) {
        setActiveIndex(steps.length - 1);
        return;
      }

      let current = 0;
      for (let i = 0; i < steps.length; i++) {
        const el = document.getElementById(steps[i].id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= triggerY) {
          current = i;
        }
      }
      setActiveIndex(current);
    };

    const scheduleCompute = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(computeActiveStep);
    };

    const handleFocusIn = (e: FocusEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;
      for (let i = steps.length - 1; i >= 0; i--) {
        const el = document.getElementById(steps[i].id);
        if (el && el.contains(target)) {
          setActiveIndex(i);
          return;
        }
      }
    };

    computeActiveStep();
    window.addEventListener("scroll", scheduleCompute, { passive: true });
    window.addEventListener("resize", scheduleCompute, { passive: true });
    document.addEventListener("focusin", handleFocusIn);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", scheduleCompute);
      window.removeEventListener("resize", scheduleCompute);
      document.removeEventListener("focusin", handleFocusIn);
    };
  }, [steps]);

  const safeIndex = Math.min(activeIndex, Math.max(0, steps.length - 1));
  const activeStep = steps[safeIndex];
  const fillRatio = steps.length > 1 ? safeIndex / (steps.length - 1) : 1;
  const percent = Math.round(((safeIndex + 1) / Math.max(1, steps.length)) * 100);
  const isFinalStep = safeIndex === steps.length - 1;

  const handleStepClick = (step: ProgressStep, idx: number) => {
    setActiveIndex(idx);
    const el = document.getElementById(step.id);
    if (el) {
      const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      el.scrollIntoView({ behavior: prefersReduced ? "auto" : "smooth", block: "start" });
    }
  };

  if (!activeStep) return null;

  return (
    <div
      className="w-full bg-brand-skyLight/70 border-t border-brand-line/80 backdrop-blur-md"
      role="region"
      aria-label="Application section progress"
    >
      <div className="max-w-4xl mx-auto px-4 py-2.5">
        {/* Top Milestone Readout */}
        <div className="flex items-center justify-between gap-2 mb-2 text-xs">
          <div className="flex items-center gap-2 min-w-0">
            <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-brand-blue text-white font-bold text-[11px] shrink-0">
              Section {activeStep.number} / {steps.length}
            </span>
            <span className="font-semibold text-brand-blue truncate">
              {activeStep.title}
            </span>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {isFinalStep ? (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-brand-green text-white font-bold text-[11px]">
                <svg className="w-3 h-3" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                  <path
                    fillRule="evenodd"
                    d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                    clipRule="evenodd"
                  />
                </svg>
                <span>Final Step &bull; 100%</span>
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white border border-brand-line text-brand-blue font-bold text-[11px] tabular-nums">
                <span
                  className={clsx(
                    "w-1.5 h-1.5 rounded-full",
                    accent === "green" ? "bg-brand-green" : "bg-brand-blue"
                  )}
                  aria-hidden="true"
                />
                <span>{percent}%</span>
              </span>
            )}
          </div>
        </div>

        {/* Gamified Milestone Progress Rail + Checkpoints */}
        <div
          className="relative"
          role="progressbar"
          aria-label="Form sections completed"
          aria-valuemin={1}
          aria-valuemax={steps.length}
          aria-valuenow={activeStep.number}
          aria-valuetext={`Section ${activeStep.number} of ${steps.length}: ${activeStep.title}`}
        >
          {/* Rail Track (aligned through the exact geometric centers of first and last circles) */}
          <div className="relative flex items-start">
            <div
              className="absolute top-3.5 -translate-y-1/2 h-2 rounded-full bg-white border border-brand-line overflow-hidden"
              style={{
                left: `${100 / (2 * steps.length)}%`,
                right: `${100 / (2 * steps.length)}%`,
              }}
              aria-hidden="true"
            >
              <div
                className="h-full w-full origin-left rounded-full bg-brand-green motion-safe:transition-transform motion-safe:duration-300 ease-out"
                style={{ transform: `scaleX(${fillRatio})` }}
              />
            </div>

            {steps.map((step, idx) => {
              const isCompleted = idx < safeIndex;
              const isCurrent = idx === safeIndex;

              return (
                <button
                  key={step.id}
                  type="button"
                  onClick={() => handleStepClick(step, idx)}
                  title={`Jump to Section ${step.number}: ${step.title}`}
                  aria-current={isCurrent ? "step" : undefined}
                  className="relative z-10 flex-1 min-w-0 flex flex-col items-center group focus:outline-none"
                >
                  <span
                    className={clsx(
                      "w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold border-2 motion-safe:transition-all motion-safe:duration-200",
                      isCompleted &&
                        "bg-brand-green border-brand-green text-white shadow-sm",
                      isCurrent &&
                        "bg-brand-blue border-brand-yellow text-white ring-4 ring-brand-yellow/45 shadow-sm scale-105",
                      !isCompleted &&
                        !isCurrent &&
                        "bg-white border-brand-line text-brand-muted group-hover:border-brand-blue group-hover:text-brand-blue"
                    )}
                  >
                    {isCompleted ? (
                      <svg
                        className="w-3.5 h-3.5"
                        viewBox="0 0 20 20"
                        fill="currentColor"
                        aria-hidden="true"
                      >
                        <path
                          fillRule="evenodd"
                          d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                          clipRule="evenodd"
                        />
                      </svg>
                    ) : (
                      step.number
                    )}
                  </span>

                  <span
                    className={clsx(
                      "hidden sm:block mt-1 text-[10px] leading-tight whitespace-nowrap motion-safe:transition-colors",
                      isCurrent
                        ? "font-bold text-brand-blue"
                        : isCompleted
                        ? "font-semibold text-brand-green"
                        : "font-medium text-brand-muted group-hover:text-brand-blue"
                    )}
                  >
                    {step.shortLabel}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
