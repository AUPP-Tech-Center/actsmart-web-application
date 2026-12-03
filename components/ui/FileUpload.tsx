"use client";

import React, { useId, useRef, useState } from "react";
import clsx from "clsx";
import { Input } from "@/components/ui/Input";

interface FileUploadProps {
  id?: string;
  name?: string;
  accept?: string;
  acceptHint?: string;
  maxSizeMB?: number;
  file: File | null;
  onFileChange: (file: File | null) => void;
  allowUrlFallback?: boolean;
  fallbackUrl?: string;
  onFallbackUrlChange?: (url: string) => void;
  fallbackPlaceholder?: string;
  hasError?: boolean;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function FileUpload({
  id,
  name,
  accept = ".pdf,.png,.jpg,.jpeg",
  acceptHint = "PDF, PNG, or JPG (max 2 MB; use a Google Drive link for larger files)",
  maxSizeMB = 2,
  file,
  onFileChange,
  allowUrlFallback = true,
  fallbackUrl = "",
  onFallbackUrlChange,
  fallbackPlaceholder = "https://drive.google.com/...",
  hasError,
}: FileUploadProps) {
  const reactId = useId();
  const inputId = id || reactId;
  const inputRef = useRef<HTMLInputElement>(null);
  const [sizeError, setSizeError] = useState<string | null>(null);
  const [useLinkMode, setUseLinkMode] = useState(false);

  const handleSelectFile = (selected: File | null) => {
    setSizeError(null);
    if (!selected) {
      onFileChange(null);
      return;
    }
    if (selected.size === 0) {
      setSizeError("The selected file is empty (0 bytes). Please choose a valid file.");
      if (inputRef.current) inputRef.current.value = "";
      return;
    }
    const allowedExts = accept
      .split(",")
      .map((s) => s.trim().toLowerCase())
      .filter((s) => s.startsWith("."));
    if (allowedExts.length > 0) {
      const dotIdx = selected.name.lastIndexOf(".");
      const ext = dotIdx !== -1 ? selected.name.slice(dotIdx).toLowerCase() : "";
      if (!ext || !allowedExts.includes(ext)) {
        setSizeError(
          `Unsupported file type. Allowed: ${allowedExts
            .map((e) => e.slice(1).toUpperCase())
            .join(", ")} (or paste a shareable link instead).`
        );
        if (inputRef.current) inputRef.current.value = "";
        return;
      }
    }
    if (selected.size > maxSizeMB * 1024 * 1024) {
      setSizeError(`File exceeds ${maxSizeMB} MB limit. Please upload a smaller file or provide a link.`);
      if (inputRef.current) inputRef.current.value = "";
      return;
    }
    onFileChange(selected);
    if (onFallbackUrlChange && fallbackUrl) {
      onFallbackUrlChange("");
    }
  };

  return (
    <div className="space-y-2">
      {!useLinkMode ? (
        <div
          className={clsx(
            "rounded-lg border border-dashed p-3.5 bg-brand-surface transition-colors",
            hasError || sizeError
              ? "border-brand-error bg-red-50/30"
              : file
              ? "border-brand-green bg-brand-skyLight/30"
              : "border-brand-line hover:border-brand-blue hover:bg-brand-skyLight/25"
          )}
        >
          <input
            ref={inputRef}
            id={inputId}
            name={name}
            type="file"
            accept={accept}
            onChange={(e) => handleSelectFile(e.target.files?.[0] || null)}
            className="visually-hidden"
          />

          {file ? (
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-2 min-w-0">
                <svg
                  className="w-4 h-4 text-brand-green shrink-0"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                  />
                </svg>
                <span className="font-semibold text-brand-blue truncate">{file.name}</span>
                <span className="text-brand-muted shrink-0">({formatBytes(file.size)})</span>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <label
                  htmlFor={inputId}
                  className="px-2.5 py-1 rounded-md border border-brand-line bg-brand-surface text-brand-blue font-medium hover:bg-gray-50 cursor-pointer"
                >
                  Replace
                </label>
                <button
                  type="button"
                  onClick={() => {
                    handleSelectFile(null);
                    if (inputRef.current) inputRef.current.value = "";
                  }}
                  className="px-2.5 py-1 rounded-md border border-brand-line bg-brand-surface text-brand-muted hover:text-brand-error hover:border-brand-error transition-colors"
                >
                  Remove
                </button>
              </div>
            </div>
          ) : (
            <label
              htmlFor={inputId}
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 cursor-pointer"
            >
              <div className="flex items-center gap-2.5">
                <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-brand-skyLight border border-brand-line text-brand-blue shrink-0">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12"
                    />
                  </svg>
                </span>
                <div className="text-xs">
                  <span className="font-semibold text-brand-blue block">
                    Click to choose a file
                  </span>
                  <span className="text-brand-muted">{acceptHint}</span>
                </div>
              </div>
              <span className="inline-flex items-center justify-center px-3 py-1.5 rounded-lg border border-brand-line bg-brand-surface text-xs font-semibold text-brand-blue shrink-0">
                Browse File
              </span>
            </label>
          )}
        </div>
      ) : (
        <Input
          type="url"
          autoCorrect="off"
          autoCapitalize="none"
          spellCheck={false}
          placeholder={fallbackPlaceholder}
          value={fallbackUrl}
          hasError={hasError}
          onChange={(e) => onFallbackUrlChange?.(e.target.value)}
        />
      )}

      {sizeError && (
        <p role="alert" className="text-xs font-medium text-brand-error">
          {sizeError}
        </p>
      )}

      {allowUrlFallback && onFallbackUrlChange && (
        <div className="flex items-center justify-between text-xs">
          <button
            type="button"
            onClick={() => {
              const next = !useLinkMode;
              setUseLinkMode(next);
              setSizeError(null);
              if (next && file) {
                onFileChange(null);
                if (inputRef.current) inputRef.current.value = "";
              } else if (!next && fallbackUrl) {
                onFallbackUrlChange("");
              }
            }}
            className="text-brand-muted hover:text-brand-blue underline underline-offset-2 transition-colors"
          >
            {useLinkMode
              ? "Switch back to file upload"
              : "Or paste a shareable Google Drive / cloud link instead"}
          </button>
        </div>
      )}
    </div>
  );
}
