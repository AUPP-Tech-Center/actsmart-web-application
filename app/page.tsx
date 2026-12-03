import React from "react";
import Link from "next/link";
import Image from "next/image";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { Badge } from "@/components/ui/Badge";
import { TrackRouter } from "@/components/form/TrackRouter";
import { LANDING_TRACKS } from "@/config/cohorts";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-brand-bg flex flex-col font-sans">
      <Header currentTrack="home" />

      {/* Welcome & Automatic Track Routing Hero */}
      <section className="bg-brand-surface border-b border-brand-line py-12 sm:py-16">
        <div className="max-w-5xl mx-auto px-4 text-center">
          <h1 className="text-3xl sm:text-4xl font-bold text-brand-blue tracking-tight leading-tight mb-4 max-w-3xl mx-auto">
            Welcome to the{" "}
            <span className="text-brand-green">ACTSmart</span>{" "}
            Application Portal
          </h1>

          <div className="text-sm sm:text-base text-brand-muted max-w-2xl mx-auto mb-8 leading-relaxed space-y-2.5">
            <p>Thank you for your interest in joining the ACTSmart Incubation Program!</p>
            <p>
              Before applying, please take a moment to{" "}
              <strong className="font-semibold text-brand-blue">read the information below carefully</strong>{" "}
              and make sure you select the track that best matches your current situation and stage of development.
            </p>
          </div>

          {/* One-link Automatic Track Routing */}
          <TrackRouter />
        </div>
      </section>

      {/* Unified Track Overview & Comparison Cards */}
      <section className="py-14 sm:py-16 px-4 max-w-6xl mx-auto w-full">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <Badge variant="track" className="mb-2.5">
            Program Tracks
          </Badge>
          <h2 className="text-2xl sm:text-3xl font-bold text-brand-blue tracking-tight mb-2.5">
            Which ACTSmart Track Is Right for You?
          </h2>
          <p className="text-sm text-brand-muted leading-relaxed">
            Compare eligibility and stage requirements across all three tracks. Track 1 routes to the Student Startup Form; Track 2 and Track 3 both use the Digital Startups/MSMEs Form.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-y-0">
          {LANDING_TRACKS.map((track) => {
            const isStudent = track.number === 1;
            const criteria = [
              { label: "Target Applicant", value: track.targetApplicant },
              { label: "Venture Maturity", value: track.ventureMaturity },
              { label: "Team Structure", value: track.teamStructure },
            ];

            return (
              <article
                key={track.key}
                className={`track-card-subgrid bg-brand-surface rounded-2xl border border-brand-line border-t-4 overflow-hidden shadow-subtle hover:shadow-card transition-all ${
                  isStudent
                    ? "border-t-brand-blue hover:border-brand-blue"
                    : "border-t-brand-green hover:border-brand-green"
                }`}
              >
                {/* Band 1: Header */}
                <div className="px-6 pt-6 pb-3">
                  <div className="mb-3">
                    <Badge variant={isStudent ? "blue" : "green"}>{track.badge}</Badge>
                  </div>
                  <h3 className="text-xl font-bold text-brand-blue leading-snug mb-1">
                    {track.title}
                  </h3>
                  <p className="text-xs font-semibold text-brand-green">{track.subtitle}</p>
                </div>

                {/* Band 2: Situation Description */}
                <div className="px-6 pb-6">
                  <p className="text-sm text-brand-muted leading-relaxed">
                    {track.question}
                  </p>
                  {track.note && (
                    <p className="mt-3.5 pl-3 border-l-2 border-brand-blue text-xs font-medium text-brand-blue leading-relaxed">
                      {track.note}
                    </p>
                  )}
                </div>

                {/* Band 3: Key Requirements */}
                <dl className="px-6 py-5 bg-brand-skyLight/35 border-t border-brand-lineLight space-y-3.5 text-xs">
                  {criteria.map((item) => (
                    <div key={item.label} className="flex items-start gap-2.5">
                      <span
                        className={`w-1.5 h-1.5 rounded-full mt-1.5 shrink-0 ${
                          isStudent ? "bg-brand-blue" : "bg-brand-green"
                        }`}
                        aria-hidden="true"
                      />
                      <div className="min-w-0">
                        <dt className="text-[11px] font-bold uppercase tracking-wider text-brand-blue">
                          {item.label}
                        </dt>
                        <dd className="text-brand-body mt-0.5 leading-snug">{item.value}</dd>
                      </div>
                    </div>
                  ))}
                </dl>

                {/* Band 4: CTA Footer */}
                <div className="px-6 pt-2 pb-6 bg-brand-skyLight/35 flex flex-col justify-end">
                  <p className="text-[11px] font-medium text-brand-muted text-center mb-2.5">
                    {isStudent ? "Student Form" : "Digital Startups/MSMEs Form"}
                  </p>
                  <Link
                    href={track.href}
                    className={`w-full py-3 px-4 rounded-xl font-semibold text-white text-[13px] whitespace-nowrap transition-colors flex items-center justify-center gap-2 ${
                      isStudent
                        ? "bg-brand-blue hover:bg-brand-blueHover"
                        : "bg-brand-green hover:bg-brand-greenHover"
                    }`}
                  >
                    <span>{track.formLabel}</span>
                    <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3" />
                    </svg>
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Program Partners Showcase */}
      <section className="bg-brand-surface border-t border-brand-line py-10 px-4">
        <div className="max-w-5xl mx-auto">
          <div className="flex flex-col md:flex-row items-center justify-center gap-8 md:gap-12">
            {/* Co-organized by */}
            <div className="flex flex-col items-center">
              <p className="text-xs font-bold text-brand-muted uppercase tracking-wider mb-5">
                Co-organized by
              </p>
              <div className="flex flex-wrap items-center justify-center gap-7 sm:gap-10">
                <Image
                  src="/assets/logo/atc-logo.png"
                  alt="AUPP Technology Center"
                  width={5010}
                  height={1400}
                  className="h-9 sm:h-10 w-auto object-contain"
                />
                <Image
                  src="/assets/logo/cadt-logo.png"
                  alt="Cambodia Academy of Digital Technology (CADT)"
                  width={800}
                  height={182}
                  className="h-6 sm:h-7 w-auto object-contain"
                />
                <Image
                  src="/assets/logo/smart-logo.png"
                  alt="Smart Axiata"
                  width={886}
                  height={330}
                  className="h-9 sm:h-10 w-auto object-contain"
                />
              </div>
            </div>

            <div className="hidden md:block w-px h-16 bg-brand-line shrink-0" aria-hidden="true" />
            <div className="md:hidden w-24 h-px bg-brand-line" aria-hidden="true" />

            {/* Supported by */}
            <div className="flex flex-col items-center">
              <p className="text-xs font-bold text-brand-muted uppercase tracking-wider mb-5">
                Supported by
              </p>
              <div className="flex flex-wrap items-center justify-center gap-7 sm:gap-10">
                <Image
                  src="/assets/logo/mptc-logo.png"
                  alt="Ministry of Post and Telecommunications (MPTC)"
                  width={359}
                  height={359}
                  className="h-11 sm:h-12 w-auto object-contain"
                />
                <Image
                  src="/assets/logo/cbrd-logo.png"
                  alt="CBRD Fund"
                  width={1167}
                  height={423}
                  className="h-10 sm:h-11 w-auto object-contain"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
