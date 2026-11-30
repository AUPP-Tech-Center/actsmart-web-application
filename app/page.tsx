import React from "react";
import Link from "next/link";
import Image from "next/image";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { Badge } from "@/components/ui/Badge";
import { COHORT_3_CONFIG } from "@/config/cohorts";

export default function HomePage() {
  const { tracks } = COHORT_3_CONFIG;

  return (
    <div className="min-h-screen bg-brand-bg flex flex-col font-sans">
      <Header currentTrack="home" />

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-brand-surface border-b border-brand-line py-16 sm:py-24">
        {/* Subtle decorative gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-br from-brand-skyLight/50 via-transparent to-brand-green/5 pointer-events-none" />

        <div className="max-w-5xl mx-auto px-4 relative z-10 text-center">
          {/* Official Partner Ribbon Banner */}
          <div className="inline-flex items-center gap-3 px-4 py-1.5 rounded-full bg-brand-skyLight border border-brand-line text-xs text-brand-body mb-6 shadow-sm">
            <span className="font-bold text-brand-blue">AUPP Technology Center</span>
            <span className="text-gray-300">&bull;</span>
            <Badge variant="cohort">Cohort 3 Registration</Badge>
            <span className="text-gray-300">&bull;</span>
            <span className="text-emerald-700 font-semibold flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              Applications Now Open
            </span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-extrabold text-brand-blue tracking-tight leading-tight mb-4 max-w-3xl mx-auto">
            Ignite Your Venture with the{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-blue via-[#1b6fae] to-brand-green">
              ACTSmart Incubation Program
            </span>
          </h1>

          <p className="text-base sm:text-lg text-brand-muted max-w-2xl mx-auto mb-10 leading-relaxed">
            Endorsed by the Ministry of Post and Telecommunications (MPTC) and powered by the CBRD Fund, CADT, and Smart Axiata. We offer seed funding, expert mentorship, and high-impact acceleration.
          </p>

          {/* Quick Track Switch Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto text-left">
            {/* Track 1: Student Startup */}
            <div className="bg-brand-surface rounded-2xl border-2 border-brand-line hover:border-brand-blue p-6 sm:p-8 transition-all duration-200 shadow-card hover:shadow-cardHover flex flex-col justify-between group">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <Badge variant="track">{tracks.student.badge}</Badge>
                  <span className="text-xs font-bold text-brand-green">Seed Fund up to $8,000</span>
                </div>

                <h2 className="text-xl sm:text-2xl font-bold text-brand-blue mb-2 group-hover:text-[#1b6fae] transition-colors">
                  {tracks.student.name}
                </h2>

                <p className="text-xs sm:text-sm text-brand-muted mb-5 leading-relaxed">
                  {tracks.student.tagline} Open to enrolled university students applying individually or in teams of 2 to 4 members.
                </p>

                <div className="space-y-2 mb-6 text-xs text-brand-body">
                  <div className="font-semibold text-brand-blue uppercase tracking-wider text-[11px]">
                    What You Receive:
                  </div>
                  <ul className="space-y-1.5 text-brand-muted list-disc list-inside">
                    {tracks.student.keyBenefits.slice(0, 3).map((b, i) => (
                      <li key={i}>{b}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <div>

                <Link
                  href="/form/cohort-3/student"
                  className="w-full py-3.5 px-5 rounded-xl font-bold text-white text-sm shadow-md transition-all duration-200 bg-brand-blue hover:bg-brand-blueHover flex items-center justify-center gap-2 group-hover:scale-[1.01]"
                >
                  Apply to Student Track
                  <svg className="w-4 h-4 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3" />
                  </svg>
                </Link>
              </div>
            </div>

            {/* Track 2: Digital Startup */}
            <div className="bg-brand-surface rounded-2xl border-2 border-brand-line hover:border-brand-green p-6 sm:p-8 transition-all duration-200 shadow-card hover:shadow-cardHover flex flex-col justify-between group">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <Badge variant="green">{tracks["digital-startup"].badge}</Badge>
                  <span className="text-xs font-bold text-brand-blue">CBRD Fund Supported</span>
                </div>

                <h2 className="text-xl sm:text-2xl font-bold text-brand-blue mb-2 group-hover:text-brand-green transition-colors">
                  {tracks["digital-startup"].name}
                </h2>

                <p className="text-xs sm:text-sm text-brand-muted mb-5 leading-relaxed">
                  {tracks["digital-startup"].tagline} Open to founders with an MVP or active MSMEs with digital integration (teams of 2 to 4).
                </p>

                <div className="space-y-2 mb-6 text-xs text-brand-body">
                  <div className="font-semibold text-brand-blue uppercase tracking-wider text-[11px]">
                    What You Receive:
                  </div>
                  <ul className="space-y-1.5 text-brand-muted list-disc list-inside">
                    {tracks["digital-startup"].keyBenefits.slice(0, 3).map((b, i) => (
                      <li key={i}>{b}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <div>

                <Link
                  href="/form/cohort-3/digital-startup"
                  className="w-full py-3.5 px-5 rounded-xl font-bold text-white text-sm shadow-md transition-all duration-200 bg-brand-green hover:bg-brand-greenHover flex items-center justify-center gap-2 group-hover:scale-[1.01]"
                >
                  Apply to Digital Startup Track
                  <svg className="w-4 h-4 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3" />
                  </svg>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Program Comparison & Details Section */}
      <section className="py-14 sm:py-20 px-4 max-w-5xl mx-auto w-full">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <Badge variant="cohort" className="mb-2">Track Comparison</Badge>
          <h2 className="text-2xl sm:text-3xl font-bold text-brand-blue mb-3">
            Which Application Track Is Right for You?
          </h2>
          <p className="text-sm text-brand-muted">
            ACTSmart Cohort 3 offers two specialized tracks tailored to your venture maturity. Review the comparison below to pick the best fit.
          </p>
        </div>

        <div className="bg-brand-surface rounded-2xl border border-brand-line shadow-subtle overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="bg-brand-skyLight border-b border-brand-line">
                  <th className="py-4 px-5 font-bold text-brand-blue uppercase text-xs">Criteria</th>
                  <th className="py-4 px-5 font-bold text-brand-blue uppercase text-xs w-5/12">Student Startup</th>
                  <th className="py-4 px-5 font-bold text-brand-blue uppercase text-xs w-5/12">Digital Startup &amp; MSME</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-lineLight text-brand-body">
                <tr>
                  <td className="py-3.5 px-5 font-semibold text-brand-blue">Target Applicant</td>
                  <td className="py-3.5 px-5 text-brand-muted">Enrolled university students (Cambodia)</td>
                  <td className="py-3.5 px-5 text-brand-muted">Early-stage founders, tech startups &amp; MSMEs</td>
                </tr>
                <tr>
                  <td className="py-3.5 px-5 font-semibold text-brand-blue">Venture Maturity</td>
                  <td className="py-3.5 px-5 text-brand-muted">Idea stage, validation, prototype, or early project</td>
                  <td className="py-3.5 px-5 text-brand-muted">Working on solution for 6+ months OR functioning MVP</td>
                </tr>
                <tr>
                  <td className="py-3.5 px-5 font-semibold text-brand-blue">Team Structure</td>
                  <td className="py-3.5 px-5 text-brand-muted">Individual applicants or teams of 2 to 4</td>
                  <td className="py-3.5 px-5 text-brand-muted">Teams of 2 to 4 (at least 1 member full-time)</td>
                </tr>
                <tr>
                  <td className="py-3.5 px-5 font-semibold text-brand-blue">Traction Requirement</td>
                  <td className="py-3.5 px-5 text-brand-muted">No prior sales required; problem-solution fit focus</td>
                  <td className="py-3.5 px-5 text-brand-muted">Proof of sales or active early adopter testing</td>
                </tr>
                <tr>
                  <td className="py-3.5 px-5 font-semibold text-brand-blue">Key Program Offering</td>
                  <td className="py-3.5 px-5 text-brand-muted">Hackathon, startup bootcamp, up to $8,000 seed fund</td>
                  <td className="py-3.5 px-5 text-brand-muted">Commercial scaling, CBRD Fund &amp; VC investor matching</td>
                </tr>
                <tr>
                  <td className="py-3.5 px-5 font-semibold text-brand-blue">Direct Application</td>
                  <td className="py-3.5 px-5">
                    <Link href="/form/cohort-3/student" className="text-brand-blue font-bold hover:underline inline-flex items-center gap-1">
                      Open Student Form &rarr;
                    </Link>
                  </td>
                  <td className="py-3.5 px-5">
                    <Link href="/form/cohort-3/digital-startup" className="text-brand-green font-bold hover:underline inline-flex items-center gap-1">
                      Open Startup Form &rarr;
                    </Link>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Program Partners Showcase */}
      <section className="bg-brand-surface border-y border-brand-line py-12 px-4">
        <div className="max-w-5xl mx-auto text-center">
          <p className="text-xs font-bold text-brand-muted uppercase tracking-wider mb-8">
            Institutional Partners &amp; Supporter Ecosystem
          </p>
          <div className="flex flex-wrap items-center justify-center gap-8 sm:gap-14">
            <div className="h-11 w-36 relative transition-transform hover:scale-105">
              <Image src="/assets/logo/atc-logo.png" alt="AUPP Technology Center" fill className="object-contain" />
            </div>
            <div className="h-11 w-24 relative transition-transform hover:scale-105">
              <Image src="/assets/logo/mptc-logo.png" alt="MPTC" fill className="object-contain" />
            </div>
            <div className="h-11 w-32 relative transition-transform hover:scale-105">
              <Image src="/assets/logo/cbrd-logo.png" alt="CBRD Fund" fill className="object-contain" />
            </div>
            <div className="h-11 w-28 relative transition-transform hover:scale-105">
              <Image src="/assets/logo/smart-logo.png" alt="Smart Axiata" fill className="object-contain" />
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
