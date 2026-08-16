"use client";

import { useState } from "react";

/** Copy link + native share + direct intents. The link IS the product — the
 *  OG card does the rendering in the feed. */
export default function ShareBar({ slug, title }: { slug: string; title: string | null }) {
  const [copied, setCopied] = useState(false);
  const url = typeof window !== "undefined" ? `${window.location.origin}/xi/${slug}` : `/xi/${slug}`;
  const text = title ?? "Mon XI de Ligue 1 Mobilis";

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  }

  async function nativeShare() {
    if (navigator.share) {
      try {
        await navigator.share({ title: text, url });
      } catch {
        // cancelled
      }
    } else {
      copy();
    }
  }

  return (
    <div className="flex flex-wrap gap-2">
      <button
        type="button"
        onClick={nativeShare}
        className="flex-1 rounded-lg border border-white/10 bg-white/5 px-3 py-2.5 text-sm font-semibold transition hover:bg-white/10"
      >
        Partager
      </button>
      <button
        type="button"
        onClick={copy}
        className="flex-1 rounded-lg border border-white/10 bg-white/5 px-3 py-2.5 text-sm font-semibold transition hover:bg-white/10"
      >
        {copied ? "Copié ✓" : "Copier le lien"}
      </button>
      <a
        href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`}
        target="_blank"
        rel="noopener noreferrer"
        className="flex-1 rounded-lg border border-white/10 bg-white/5 px-3 py-2.5 text-center text-sm font-semibold transition hover:bg-white/10"
      >
        Facebook
      </a>
      <a
        href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`}
        target="_blank"
        rel="noopener noreferrer"
        className="flex-1 rounded-lg border border-white/10 bg-white/5 px-3 py-2.5 text-center text-sm font-semibold transition hover:bg-white/10"
      >
        X
      </a>
    </div>
  );
}
