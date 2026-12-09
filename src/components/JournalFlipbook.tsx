"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { PageFlip } from "page-flip/dist/js/page-flip.module.js";

export type JournalSection = { label: string; page: number };

/**
 * A page-turning preview of a printed journal, built on page-flip.
 *
 * The library is browser-only, so it is imported inside the effect. Until it
 * mounts, and if it ever fails to load, the pages render as a plain
 * horizontally scrolling strip, so the journal can always be read.
 */
export default function JournalFlipbook({
  pages,
  sections,
  pageWidth,
  pageHeight,
}: {
  pages: string[];
  sections: JournalSection[];
  pageWidth: number;
  pageHeight: number;
}) {
  const N = pages.length;
  const bookRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const flipRef = useRef<PageFlip | null>(null);
  const [index, setIndex] = useState(0);
  const [spread, setSpread] = useState(false);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const el = bookRef.current;
    if (!el) return;

    // Keep the whole book on screen: cap its width by the height available.
    const fit = () => {
      const stage = stageRef.current;
      if (!stage) return;
      const avail = Math.max(340, window.innerHeight - 220);
      const w = Math.max(240, Math.min(560, (avail * pageWidth) / pageHeight));
      stage.style.maxWidth = `${window.innerWidth > 720 ? w * 2 : w}px`;
    };

    import("page-flip/dist/js/page-flip.module.js")
      .then(({ PageFlip }) => {
        if (cancelled) return;
        fit();
        const flip = new PageFlip(el, {
          width: pageWidth,
          height: pageHeight,
          size: "stretch",
          minWidth: 240,
          maxWidth: 560,
          minHeight: 340,
          maxHeight: 796,
          maxShadowOpacity: 0.45,
          showCover: true,
          mobileScrollSupport: false,
          usePortrait: true,
          flippingTime: 700,
          autoSize: true,
        });
        // HTML pages rather than loadFromImages: the canvas renderer paints its
        // whole area white, which leaves a blank sheet beside each cover.
        const items = pages.map((src, i) => {
          const page = document.createElement("div");
          const img = document.createElement("img");
          img.src = src;
          img.alt = `Page ${i + 1}`;
          img.draggable = false;
          img.decoding = "async";
          img.loading = i < 4 ? "eager" : "lazy";
          img.style.cssText = "display:block;width:100%;height:100%;object-fit:cover;user-select:none";
          page.style.background = "#f6f4f0";
          page.appendChild(img);
          return page;
        });
        flip.loadFromHTML(items);
        flip.on("flip", (e) => setIndex(e.data));
        flip.on("changeOrientation", () => setSpread(flip.getOrientation() === "landscape"));
        setSpread(flip.getOrientation() === "landscape");
        flipRef.current = flip;
        setReady(true);
      })
      .catch(() => !cancelled && setFailed(true));

    window.addEventListener("resize", fit);
    return () => {
      cancelled = true;
      window.removeEventListener("resize", fit);
      flipRef.current?.destroy();
      flipRef.current = null;
    };
  }, [pages, pageWidth, pageHeight]);

  const step = useCallback((d: 1 | -1) => {
    const f = flipRef.current;
    if (!f) return;
    if (d > 0) f.flipNext();
    else f.flipPrev();
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).tagName === "SELECT") return;
      if (e.key === "ArrowRight") {
        e.preventDefault();
        step(1);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        step(-1);
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [step]);

  let label: string;
  if (index === 0) label = "Cover";
  else if (!spread || index === N - 1) label = `Page ${index + 1} of ${N}`;
  else {
    const left = index % 2 === 1 ? index : index - 1;
    label = `Pages ${left + 1}–${Math.min(left + 2, N)} of ${N}`;
  }

  // The section the reader is in: in a spread, judge by the right-hand page.
  const at = spread && index % 2 === 1 ? Math.min(index + 1, N - 1) : index;
  let current = sections[0].page;
  for (const s of sections) if (s.page - 1 <= at) current = s.page;

  const showFallback = failed;

  return (
    <div className="journal-stage">
      <div className="flex justify-center px-2">
        <div ref={stageRef} className="w-full max-w-[1120px]">
          {!ready && !failed && (
            <p className="py-16 text-center text-[0.9375rem] text-white/60">Opening the journal…</p>
          )}
          <div
            ref={bookRef}
            aria-label="Flipbook of the journal"
            className={showFallback ? "hidden" : "drop-shadow-[0_22px_34px_rgba(0,0,0,0.55)]"}
          />
          {showFallback && (
            <div
              role="region"
              aria-label="Journal pages"
              className="flex snap-x snap-mandatory gap-4 overflow-x-auto pb-3"
            >
              {pages.map((src, i) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  key={src}
                  src={src}
                  alt={`Page ${i + 1}`}
                  loading={i < 3 ? "eager" : "lazy"}
                  className="h-[min(72vh,640px)] w-auto flex-none snap-center rounded-[2px] shadow-[0_12px_26px_rgba(0,0,0,0.5)]"
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {!showFallback && (
        <nav
          aria-label="Page controls"
          className="mt-8 flex flex-wrap items-center justify-center gap-x-4 gap-y-3"
        >
          <button
            type="button"
            onClick={() => step(-1)}
            disabled={!ready || index === 0}
            className="journal-btn"
            aria-label="Previous page"
          >
            ‹ Previous
          </button>
          <span aria-live="polite" className="min-w-[130px] text-center text-[0.875rem] text-white/70">
            {label}
          </span>
          <button
            type="button"
            onClick={() => step(1)}
            disabled={!ready || index >= N - 1}
            className="journal-btn journal-btn-primary"
            aria-label="Next page"
          >
            Next ›
          </button>
          <label htmlFor="journal-jump" className="sr-only">
            Jump to section
          </label>
          <select
            id="journal-jump"
            className="journal-btn"
            value={current}
            disabled={!ready}
            onChange={(e) => flipRef.current?.flip(Number(e.target.value) - 1)}
          >
            {sections.map((s) => (
              <option key={s.page} value={s.page}>
                {s.label}
              </option>
            ))}
          </select>
          <p className="w-full text-center text-[0.8125rem] text-white/55">
            Drag a page corner, click the page edges, or use the ← → keys.
          </p>
        </nav>
      )}
    </div>
  );
}
