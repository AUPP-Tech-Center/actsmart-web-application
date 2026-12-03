import React from "react";
import Link from "next/link";
import Image from "next/image";

interface HeaderProps {
  currentTrack?: "student" | "digital-startup" | "home";
  bottomBar?: React.ReactNode;
}

export function Header({ currentTrack = "home", bottomBar }: HeaderProps) {
  return (
    <header className="w-full bg-brand-surface border-b border-brand-line sticky top-0 z-40 backdrop-blur-md bg-white/95">
      {/* Main Nav Bar */}
      <div className="max-w-5xl mx-auto px-4 py-3 sm:py-4 flex flex-col sm:flex-row items-center justify-between gap-3">
        <Link href="/" className="flex items-center hover:opacity-90 transition-opacity">
          <Image
            src="/assets/logo/actsmart-logo.svg"
            alt="ACTSmart Incubation Program"
            width={750}
            height={466}
            className="h-12 w-auto"
            priority
          />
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
            Digital Startups/MSMEs Track
          </Link>
        </nav>
      </div>
      {bottomBar}
    </header>
  );
}
