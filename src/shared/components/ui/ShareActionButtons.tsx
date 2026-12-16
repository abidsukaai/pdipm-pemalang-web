"use client";

import { useState } from "react";
import { Check, MessageCircle, Share2 } from "lucide-react";

interface ShareActionButtonsProps {
  path: string;
  shareMessagePrefix: string;
}

export function ShareActionButtons({
  path,
  shareMessagePrefix,
}: ShareActionButtonsProps) {
  const [copied, setCopied] = useState(false);

  const getFullUrl = () => {
    if (typeof window === "undefined") return path;
    return `${window.location.origin}${path}`;
  };

  const handleShareWhatsApp = () => {
    const fullUrl = getFullUrl();
    const text = `${shareMessagePrefix}\n${fullUrl}`;
    window.open(
      `https://wa.me/?text=${encodeURIComponent(text)}`,
      "_blank",
      "noopener,noreferrer"
    );
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(getFullUrl());
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-3">
      <button
        type="button"
        onClick={handleShareWhatsApp}
        className="inline-flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-full border-2 border-[#0c4a6e] bg-brand-mint px-5 py-2.5 text-xs font-black text-[#0c4a6e] shadow-[3px_3px_0px_#0c4a6e] transition-transform hover:-translate-y-0.5 active:scale-95 sm:flex-none sm:text-sm"
      >
        <MessageCircle className="h-4 w-4" />
        <span>Bagikan ke WhatsApp</span>
      </button>

      <button
        type="button"
        onClick={handleCopyLink}
        className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-full border-2 border-[#0c4a6e] bg-[#0284c7] px-5 py-2.5 text-xs font-black text-white shadow-[3px_3px_0px_#0c4a6e] transition-transform hover:-translate-y-0.5 active:scale-95 sm:text-sm"
      >
        {copied ? (
          <>
            <Check className="h-4 w-4 text-brand-mint" />
            <span>Tautan Disalin!</span>
          </>
        ) : (
          <>
            <Share2 className="h-4 w-4" />
            <span>Salin Link</span>
          </>
        )}
      </button>
    </div>
  );
}