"use client";

import React from "react";
import clsx from "clsx";
import { STARTUP_STAGE_MATRIX, StartupDevelopmentStage } from "@/config/cohorts";

interface StartupStageReferenceProps {
  selectedStage: string;
  onSelectStage?: (stage: StartupDevelopmentStage) => void;
}

const ROW_DEFINITIONS: { key: keyof Omit<typeof STARTUP_STAGE_MATRIX[number], "stage" | "displayLabel">; label: string }[] = [
  { key: "teams", label: "Teams" },
  { key: "products", label: "Products" },
  { key: "markets", label: "Markets" },
  { key: "investments", label: "Investments" },
  { key: "revenueStreams", label: "Revenue Streams" },
  { key: "revenue", label: "Revenue" },
];

export function StartupStageReference({
  selectedStage,
  onSelectStage,
}: StartupStageReferenceProps) {
  return (
    <div className="mt-3 rounded-xl border border-brand-line bg-brand-surface overflow-hidden">
      <div className="px-4 py-2.5 bg-brand-skyLight/60 border-b border-brand-line flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-bold text-brand-blue tracking-wide">
          Figure 5. Startup Development Stages (Reference Guide)
        </span>
        <span className="text-[11px] text-brand-muted">
          Click a stage column or select below
        </span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs min-w-[640px]">
          <thead>
            <tr className="border-b border-brand-line">
              <th className="py-2.5 px-3 font-bold text-brand-muted uppercase tracking-wider text-[11px] bg-gray-50 w-28">
                Dimension
              </th>
              {STARTUP_STAGE_MATRIX.map((col) => {
                const isActive = selectedStage === col.stage;
                return (
                  <th
                    key={col.stage}
                    className={clsx(
                      "py-2.5 px-3 font-bold text-center border-l border-brand-lineLight transition-colors",
                      isActive
                        ? "bg-brand-blue text-white"
                        : "bg-gray-50 text-brand-blue hover:bg-brand-skyLight/60",
                      onSelectStage && "cursor-pointer"
                    )}
                    onClick={() => onSelectStage?.(col.stage)}
                  >
                    <div className="leading-tight">{col.displayLabel}</div>
                    {col.stage === "Ideation" && (
                      <div
                        className={clsx(
                          "text-[10px] font-normal mt-0.5",
                          isActive ? "text-white/80" : "text-brand-muted"
                        )}
                      >
                        (Student Track)
                      </div>
                    )}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody className="divide-y divide-brand-lineLight">
            {ROW_DEFINITIONS.map((row) => (
              <tr key={row.key}>
                <th
                  scope="row"
                  className="py-2 px-3 font-semibold text-brand-blue bg-gray-50/70 align-top"
                >
                  {row.label}
                </th>
                {STARTUP_STAGE_MATRIX.map((col) => {
                  const isActive = selectedStage === col.stage;
                  return (
                    <td
                      key={`${row.key}-${col.stage}`}
                      onClick={() => onSelectStage?.(col.stage)}
                      className={clsx(
                        "py-2 px-3 border-l border-brand-lineLight align-top text-[11px] leading-snug transition-colors",
                        isActive
                          ? "bg-brand-skyLight/70 text-brand-blue font-medium"
                          : "text-brand-muted",
                        onSelectStage && "cursor-pointer hover:bg-brand-skyLight/40"
                      )}
                    >
                      {col[row.key]}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="px-4 py-2 bg-gray-50/70 border-t border-brand-lineLight flex flex-wrap items-center justify-between gap-2 text-[11px] text-brand-muted">
        <span>
          Early-stage risk (Ideation–Operation): Startup closure (failure, split, or pivot).
        </span>
        <span>
          Later-stage outcomes (post-Scaling): Exit Strategy (IPO, M&amp;A, or SME growth).
        </span>
      </div>
    </div>
  );
}
