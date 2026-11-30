import React from "react";
import Link from "next/link";
import Image from "next/image";
import { Badge } from "@/components/ui/Badge";

interface HeaderProps {
  currentTrack?: "student" | "digital-startup" | "home";
  cohortText?: string;
}

export function Header({ currentTrack = "home", cohortText = "#Cohort3" }: HeaderProps) {
  return (
    <header className="w-full bg-brand-surface border-b border-brand-line sticky top-0 z-40 backdrop-blur-md bg-white/95">
      {/* Top Partner Ribbon */}
      <div className="bg-brand-blue text-white text-[11px] py-1.5 px-4">
        <div className="max-w-5xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="opacity-80">Supported by</span>
            <span className="font-semibold text-white">MPTC &amp; CBRD Fund</span>
            <span className="opacity-40">&bull;</span>
            <span className="opacity-80">Co-organized by</span>
            <span className="font-semibold text-white">ATC &bull; CADT &bull; Smart Axiata</span>
          </div>
          <div className="flex items-center gap-2 text-xs">
            <a
              href="mailto:r.lun@aupptechcenter.com"
              className="text-gray-300 hover:text-white transition-colors"
            >
              Contact Support
            </a>
          </div>
        </div>
      </div>

      {/* Main Nav Bar */}
      <div className="max-w-5xl mx-auto px-4 py-3 sm:py-4 flex flex-col sm:flex-row items-center justify-between gap-3">
        <Link href="/" className="flex items-center gap-3 hover:opacity-90 transition-opacity">
          {/* ATC Logo */}
          <div className="h-10 w-32 relative hidden sm:block">
            <Image
              src="/assets/logo/atc-logo.png"
              alt="AUPP Technology Center"
              fill
              className="object-contain"
              priority
            />
          </div>

          <div className="h-6 w-px bg-brand-line hidden sm:block" />

          {/* ACTSmart Logo */}
          <div className="flex items-center gap-2.5">
            <div className="w-1.5 h-10 bg-brand-green rounded-sm shrink-0" />
            <div className="flex flex-col">
              <span className="font-bold text-brand-blue text-base sm:text-lg leading-tight tracking-tight">
                ACTSmart Incubation Program
              </span>
            </div>
            <Badge variant="cohort" className="ml-1.5 shadow-sm text-[11px]">
              {cohortText}
            </Badge>
          </div>
        </Link>

        {/* Track Switcher */}
        <nav className="flex items-center gap-1.5 p-1 bg-brand-skyLight rounded-xl border border-brand-line text-xs font-medium">
          <Link
            href="/"
            className={`px-3 py-1.5 rounded-lg transition-all ${currentTrack === "home"
                ? "bg-brand-blue text-white shadow-sm font-semibold"
                : "text-brand-muted hover:text-brand-blue hover:bg-white/60"
              }`}
          >
            Overview
          </Link>
          <Link
            href="/form/cohort-3/student"
            className={`px-3 py-1.5 rounded-lg transition-all ${currentTrack === "student"
                ? "bg-brand-blue text-white shadow-sm font-semibold"
                : "text-brand-muted hover:text-brand-blue hover:bg-white/60"
              }`}
          >
            Student Track
          </Link>
          <Link
            href="/form/cohort-3/digital-startup"
            className={`px-3 py-1.5 rounded-lg transition-all ${currentTrack === "digital-startup"
                ? "bg-brand-blue text-white shadow-sm font-semibold"
                : "text-brand-muted hover:text-brand-blue hover:bg-white/60"
              }`}
          >
            Digital Startup Track
          </Link>
        </nav>
      </div>
    </header>
  );
}
