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
          {/* Official Program Ribbon */}
          <div className="inline-flex flex-wrap items-center justify-center gap-2.5 px-4 py-1.5 rounded-full bg-brand-skyLight border border-brand-line text-xs text-brand-body mb-6">
            <span className="font-bold text-brand-blue">AUPP Technology Center</span>
            <span className="text-brand-line">&bull;</span>
            <Badge variant="cohort">Cohort 3 Registration</Badge>
            <span className="text-brand-line">&bull;</span>
            <span className="text-brand-green font-semibold inline-flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-brand-green" aria-hidden="true" />
              Applications Open
            </span>
          </div>

          <h1 className="text-3xl sm:text-4xl font-bold text-brand-blue tracking-tight leading-tight mb-4 max-w-3xl mx-auto">
            Welcome to the{" "}
            <span className="text-brand-green">ACTSmart</span>{" "}
            Application Portal
          </h1>

          <p className="text-sm sm:text-base text-brand-muted max-w-2xl mx-auto mb-8 leading-relaxed">
            Thank you for your interest in joining the ACTSmart Incubation Program, endorsed by the Ministry of Post and Telecommunications (MPTC) with support from the CBRD Fund, CADT, and Smart Axiata. Please read the track options carefully and choose the track that best matches your current stage.
          </p>

          {/* One-link Automatic Track Routing */}
          <TrackRouter />
        </div>
      </section>

      {/* Unified Track Overview & Comparison Cards */}
      <section className="py-12 sm:py-16 px-4 max-w-5xl mx-auto w-full">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <Badge variant="track" className="mb-2">
            Program Tracks
          </Badge>
          <h2 className="text-2xl sm:text-3xl font-bold text-brand-blue mb-2">
            Which ACTSmart Track Is Right for You?
          </h2>
          <p className="text-sm text-brand-muted">
            Compare eligibility and stage requirements across all three tracks. Track 1 routes to the Student Startup Form; Track 2 and Track 3 both use the MVP / MSME Application Form.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {LANDING_TRACKS.map((track) => {
            const isStudent = track.number === 1;
            const criteria = [
              { label: "Target Applicant", value: track.targetApplicant },
              { label: "Venture Maturity", value: track.ventureMaturity },
              { label: "Team Structure", value: track.teamStructure },
            ];

            return (
              <div
                key={track.key}
                className="bg-brand-surface rounded-2xl border border-brand-line hover:border-brand-blue p-6 transition-colors shadow-subtle flex flex-col"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <Badge variant={isStudent ? "blue" : "green"}>{track.badge}</Badge>
                    <span className="text-[11px] font-medium text-brand-muted">
                      {isStudent ? "Student Form" : "MVP / MSME Form"}
                    </span>
                  </div>

                  <h3 className="text-lg font-bold text-brand-blue mb-1">{track.title}</h3>
                  <p className="text-xs font-semibold text-brand-green mb-3">{track.subtitle}</p>

                  <p className="text-xs sm:text-sm text-brand-muted leading-relaxed mb-3">
                    {track.question}
                  </p>

                  {track.note && (
                    <p className="text-xs font-medium text-brand-blue bg-brand-skyLight/60 border border-brand-line rounded-lg px-3 py-2 mb-3">
                      {track.note}
                    </p>
                  )}
                </div>

                <div className="mt-auto pt-3">
                  <dl className="bg-brand-skyLight/40 border border-brand-lineLight rounded-xl px-3.5 py-2.5 divide-y divide-brand-lineLight text-xs mb-4">
                    {criteria.map((item) => (
                      <div key={item.label} className="py-2 first:pt-0.5 last:pb-0.5">
                        <dt className="text-[11px] font-bold uppercase tracking-wide text-brand-blue">
                          {item.label}
                        </dt>
                        <dd className="text-brand-muted mt-0.5 leading-snug">{item.value}</dd>
                      </div>
                    ))}
                  </dl>

                  <Link
                    href={track.href}
                    className={`w-full py-2.5 px-4 rounded-xl font-semibold text-white text-xs sm:text-sm transition-colors flex items-center justify-center gap-2 ${
                      isStudent
                        ? "bg-brand-blue hover:bg-brand-blueHover"
                        : "bg-brand-green hover:bg-brand-greenHover"
                    }`}
                  >
                    <span>{track.formLabel}</span>
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3" />
                    </svg>
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Program Partners Showcase */}
      <section className="bg-brand-surface border-t border-brand-line py-10 px-4">
        <div className="max-w-5xl mx-auto text-center">
          <p className="text-xs font-bold text-brand-muted uppercase tracking-wider mb-6">
            Institutional Partners &amp; Supporter Ecosystem
          </p>
          <div className="flex flex-wrap items-center justify-center gap-8 sm:gap-14">
            <div className="h-10 w-36 relative">
              <Image src="/assets/logo/atc-logo.png" alt="AUPP Technology Center" fill className="object-contain" />
            </div>
            <div className="h-10 w-24 relative">
              <Image src="/assets/logo/mptc-logo.png" alt="MPTC" fill className="object-contain" />
            </div>
            <div className="h-10 w-32 relative">
              <Image src="/assets/logo/cbrd-logo.png" alt="CBRD Fund" fill className="object-contain" />
            </div>
            <div className="h-10 w-28 relative">
              <Image src="/assets/logo/smart-logo.png" alt="Smart Axiata" fill className="object-contain" />
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
