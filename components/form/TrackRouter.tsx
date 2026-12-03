"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import clsx from "clsx";
import { LANDING_TRACKS, LandingTrackOption } from "@/config/cohorts";

export function TrackRouter() {
  const router = useRouter();
  const [selectedKey, setSelectedKey] = useState<LandingTrackOption["key"] | "">("");

  const selectedTrack = LANDING_TRACKS.find((t) => t.key === selectedKey);

  const handleContinue = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedTrack) {
      router.push(selectedTrack.href);
    }
  };

  return (
    <form
      onSubmit={handleContinue}
      className="max-w-3xl mx-auto bg-brand-surface border border-brand-line rounded-2xl p-5 sm:p-7 text-left shadow-subtle"
      aria-labelledby="track-router-heading"
    >
      <div className="border-l-4 border-brand-green pl-3.5 mb-5">
        <p className="text-[11px] font-bold uppercase tracking-wider text-brand-green mb-0.5">
          Automatic Track Routing
        </p>
        <h2 id="track-router-heading" className="text-base sm:text-lg font-bold text-brand-blue">
          Choose the right track to start your application
        </h2>
        <p className="text-xs text-brand-muted mt-0.5">
          Select the statement that best matches your current situation, and we will direct you to the right form.
        </p>
      </div>

      <fieldset className="space-y-2.5 border-0 p-0 m-0">
        <legend className="visually-hidden">Select your ACTSmart application track</legend>
        {LANDING_TRACKS.map((track) => {
          const isSelected = selectedKey === track.key;
          const radioId = `router-track-${track.key}`;

          return (
            <label
              key={track.key}
              htmlFor={radioId}
              className={clsx(
                "flex items-start gap-3 p-3.5 rounded-xl border cursor-pointer transition-colors",
                isSelected
                  ? "border-brand-blue bg-brand-skyLight/60"
                  : "border-brand-line bg-brand-surface hover:border-gray-300"
              )}
            >
              <input
                id={radioId}
                type="radio"
                name="trackSelection"
                value={track.key}
                checked={isSelected}
                onChange={() => setSelectedKey(track.key)}
                className="mt-1 h-4 w-4 shrink-0 accent-brand-blue"
              />
              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2 mb-0.5">
                  <span className="text-[11px] font-bold uppercase tracking-wide text-brand-green">
                    {track.badge}
                  </span>
                  <span className="text-sm font-bold text-brand-blue">
                    {track.title} — {track.subtitle}
                  </span>
                </div>
                <p className="text-xs text-brand-muted leading-relaxed">{track.question}</p>
                {track.note && (
                  <p className="text-[11px] font-medium text-brand-blue mt-1">{track.note}</p>
                )}
              </div>
            </label>
          );
        })}
      </fieldset>

      <div className="mt-5 pt-4 border-t border-brand-lineLight flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="text-xs text-brand-muted">
          {selectedTrack ? (
            <span>
              Matched form:{" "}
              <strong className="text-brand-blue">
                {selectedTrack.number === 1 ? "Student Startup Form" : "Digital Startups/MSMEs Form"}
              </strong>
            </span>
          ) : (
            <span>Select one option above to proceed.</span>
          )}
        </div>

        <button
          type="submit"
          disabled={!selectedTrack}
          className="px-5 py-2.5 rounded-xl text-sm font-bold text-white bg-brand-blue hover:bg-brand-blueHover disabled:opacity-45 disabled:cursor-not-allowed transition-colors inline-flex items-center justify-center gap-2 shrink-0"
        >
          <span>{selectedTrack ? selectedTrack.formLabel : "Continue to Application"}</span>
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3" />
          </svg>
        </button>
      </div>
    </form>
  );
}
