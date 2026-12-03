import React from "react";

export function Footer() {
  return (
    <footer className="w-full bg-brand-surface border-t border-brand-line py-10 px-4 text-brand-muted text-xs">
      <div className="max-w-5xl mx-auto flex flex-col md:flex-row items-center md:items-start justify-between gap-6">
        <div className="flex flex-col items-center md:items-start gap-2">
          <span className="font-bold text-brand-blue text-sm">
            ACTSmart Incubation Program
          </span>
          <p className="text-center md:text-left text-gray-500 max-w-md leading-relaxed">
            Empowering Cambodia&apos;s digital transformation through entrepreneurship, mentorship, and seed funding support.
          </p>
        </div>

        <div className="flex flex-col items-center md:items-end text-center md:text-right gap-1">
          <p>&copy; {new Date().getFullYear()} ACTSmart Incubation Program. All rights reserved.</p>
          <p>Need assistance?</p>
          <p className="flex flex-wrap items-center justify-center md:justify-end gap-x-2 gap-y-1">
            <span>
              Email:{" "}
              <a
                href="mailto:r.lun@aupptechcenter.com"
                className="text-brand-blue font-semibold hover:underline"
              >
                r.lun@aupptechcenter.com
              </a>
            </span>
            <span className="text-gray-300" aria-hidden="true">&bull;</span>
            <span>
              Telegram:{" "}
              <a
                href="https://t.me/Raboulun"
                target="_blank"
                rel="noopener noreferrer"
                className="text-brand-blue font-semibold hover:underline"
              >
                @Raboulun
              </a>
            </span>
          </p>
        </div>
      </div>
    </footer>
  );
}
