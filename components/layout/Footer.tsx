import React from "react";
import Image from "next/image";

export function Footer() {
  return (
    <footer className="w-full bg-brand-surface border-t border-brand-line mt-16 py-10 px-4 text-brand-muted text-xs">
      <div className="max-w-5xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="flex flex-col items-center md:items-start gap-2">
          <div className="flex items-center gap-3">
            <span className="font-bold text-brand-blue text-sm">
              ACTSmart Incubation Program
            </span>
            <span className="text-gray-300">|</span>
            <span className="font-medium text-brand-body">AUPP Technology Center</span>
          </div>
          <p className="text-center md:text-left text-gray-500 max-w-md">
            Empowering Cambodia&apos;s digital transformation through entrepreneurship, mentorship, and seed funding support.
          </p>
        </div>

        {/* Partner Logos */}
        <div className="flex items-center gap-4 py-2 px-3 bg-white rounded-xl border border-brand-line shadow-sm">
          <div className="h-7 w-20 relative">
            <Image
              src="/assets/logo/atc-logo.png"
              alt="ATC"
              fill
              className="object-contain"
            />
          </div>
          <div className="h-7 w-12 relative">
            <Image
              src="/assets/logo/mptc-logo.png"
              alt="MPTC"
              fill
              className="object-contain"
            />
          </div>
          <div className="h-7 w-16 relative">
            <Image
              src="/assets/logo/cbrd-logo.png"
              alt="CBRD Fund"
              fill
              className="object-contain"
            />
          </div>
          <div className="h-6 w-14 relative">
            <Image
              src="/assets/logo/smart-logo.png"
              alt="Smart Axiata"
              fill
              className="object-contain"
            />
          </div>
        </div>

        <div className="text-center md:text-right space-y-1">
          <p>&copy; {new Date().getFullYear()} AUPP Technology Center (ATC). All rights reserved.</p>
          <p>
            Need assistance? Telegram:{" "}
            <a
              href="https://t.me/AUPPTechnologyCenter"
              target="_blank"
              rel="noreferrer"
              className="text-brand-blue font-semibold hover:underline"
            >
              @AUPPTechnologyCenter
            </a>{" "}
            &bull; Email:{" "}
            <a
              href="mailto:info@aupptechcenter.com"
              className="text-brand-blue font-semibold hover:underline"
            >
              info@aupptechcenter.com
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
