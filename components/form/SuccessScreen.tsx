import React, { useState } from "react";
import Link from "next/link";
import { Badge } from "@/components/ui/Badge";

interface SuccessScreenProps {
  registrationId: string;
  applicantName: string;
  trackName: string;
  submittedAt: string;
  onReset?: () => void;
}

export function SuccessScreen({
  registrationId,
  applicantName,
  trackName,
  submittedAt,
  onReset,
}: SuccessScreenProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
        await navigator.clipboard.writeText(registrationId);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }
    } catch {
      // Clipboard API unavailable or permission denied; ID remains selectable via select-all
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="w-full max-w-xl mx-auto py-8 text-center">
      {/* 4-Block Brand Identity Motif (minimalist solid ACTSmart palette) */}
      <div className="flex gap-2 justify-center mb-6" aria-hidden="true">
        <span className="w-3.5 h-3.5 rounded-sm bg-brand-blue" />
        <span className="w-3.5 h-3.5 rounded-sm bg-brand-sky" />
        <span className="w-3.5 h-3.5 rounded-sm bg-brand-green" />
        <span className="w-3.5 h-3.5 rounded-sm bg-brand-yellow" />
      </div>

      <Badge variant="green" className="mb-3 text-xs uppercase tracking-wider font-bold">
        Application Received
      </Badge>

      <h1 className="text-2xl sm:text-3xl font-bold text-brand-blue mb-2">
        You&apos;re Registered!
      </h1>

      <p className="text-sm text-brand-muted max-w-md mx-auto mb-6">
        A submission record has been successfully logged for{" "}
        <strong className="text-brand-blue font-semibold">{applicantName}</strong> under the{" "}
        <span className="font-medium text-brand-blue">{trackName}</span> track.
      </p>

      {/* Ticket Card */}
      <div className="bg-brand-skyLight/60 border border-brand-line rounded-2xl p-6 mb-8 text-left relative overflow-hidden">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-brand-line/60 pb-4 mb-4">
          <div>
            <span className="text-[11px] font-bold text-brand-muted uppercase tracking-wider block">
              Official Registration ID
            </span>
            <span className="text-lg sm:text-xl font-mono font-bold text-brand-blue tracking-tight select-all">
              {registrationId}
            </span>
          </div>
          <button
            onClick={handleCopy}
            type="button"
            className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 bg-brand-surface rounded-lg border border-brand-line text-xs font-semibold text-brand-blue hover:bg-white shadow-sm transition-all"
          >
            {copied ? (
              <>
                <svg className="w-3.5 h-3.5 text-brand-green" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                </svg>
                Copied!
              </>
            ) : (
              <>
                <svg className="w-3.5 h-3.5 text-brand-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                </svg>
                Copy ID
              </>
            )}
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div>
            <span className="text-brand-muted block">Program Track</span>
            <span className="font-semibold text-brand-body">{trackName}</span>
          </div>
          <div>
            <span className="text-brand-muted block">Cohort</span>
            <span className="font-semibold text-brand-body">ACTSmart Cohort 3</span>
          </div>
          <div>
            <span className="text-brand-muted block">Submission Time</span>
            <span className="font-semibold text-brand-body">
              {new Date(submittedAt).toLocaleString("en-US", {
                dateStyle: "medium",
                timeStyle: "short",
              })}
            </span>
          </div>
          <div>
            <span className="text-brand-muted block">Review Status</span>
            <span className="inline-flex items-center gap-1.5 font-semibold text-brand-blue">
              <span className="w-2 h-2 rounded-full bg-brand-green" aria-hidden="true" />
              Under Screening Review
            </span>
          </div>
        </div>
      </div>

      {/* Next Steps Guidance */}
      <div className="bg-brand-surface border border-brand-line rounded-xl p-5 mb-8 text-left text-xs space-y-3">
        <h3 className="font-bold text-brand-blue text-sm uppercase tracking-wide">
          What Happens Next?
        </h3>
        <ul className="space-y-2 text-brand-muted list-disc list-inside">
          <li>
            <strong className="text-brand-body">Document Screening:</strong> Our admissions committee will review your submission against the eligibility criteria.
          </li>
          <li>
            <strong className="text-brand-body">Notification:</strong> Shortlisted applicants will be notified via Email and Telegram within 5-7 business days.
          </li>
          <li>
            <strong className="text-brand-body">Stay Connected:</strong> Join our Telegram community for real-time announcements:{" "}
            <a
              href="https://t.me/AUPPTechnologyCenter"
              target="_blank"
              rel="noopener noreferrer"
              className="text-brand-blue font-semibold hover:underline inline-flex items-center gap-0.5"
            >
              @AUPPTechnologyCenter
              <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
              </svg>
            </a>
          </li>
        </ul>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
        <button
          onClick={handlePrint}
          type="button"
          className="w-full sm:w-auto px-5 py-2.5 bg-brand-surface rounded-xl border border-brand-line text-xs font-semibold text-brand-blue hover:bg-gray-50 shadow-sm transition-all flex items-center justify-center gap-2"
        >
          <svg className="w-4 h-4 text-brand-blue" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
          </svg>
          Print Application Slip
        </button>

        <Link
          href="/"
          className="w-full sm:w-auto px-5 py-2.5 bg-brand-blue rounded-xl text-xs font-semibold text-white hover:bg-brand-blueHover shadow-sm transition-all flex items-center justify-center gap-2"
        >
          Return to Hub
        </Link>

        {onReset && (
          <button
            onClick={onReset}
            type="button"
            className="w-full sm:w-auto px-4 py-2 text-xs font-medium text-brand-muted hover:text-brand-blue transition-colors"
          >
            Submit Another
          </button>
        )}
      </div>
    </div>
  );
}
