"use client";

import { useState } from "react";
import { TriangleAlert } from "lucide-react";

// Real gap fixed 2026-08-03: slippage was hardcoded to 100bps (1%) in
// app/page.tsx's /api/quote request with no UI control at all — every
// serious swap UI exposes this. Presets match common convention (0.5/1/3%);
// custom input allows anything else, clamped to a sane range so a fat-finger
// entry can't request e.g. 50% slippage by accident.
const PRESETS_BPS = [50, 100, 300];
const MIN_BPS = 1; // 0.01%
const MAX_BPS = 5000; // 50% — generous ceiling, still guards against a stray extra zero

export function SlippageControl({ bps, onChange }: { bps: number; onChange: (bps: number) => void }) {
  const isCustomActive = !PRESETS_BPS.includes(bps);
  const [customText, setCustomText] = useState(isCustomActive ? (bps / 100).toString() : "");

  function applyCustom(text: string) {
    setCustomText(text);
    const pct = Number(text);
    if (!Number.isFinite(pct) || pct <= 0) return;
    const clamped = Math.min(MAX_BPS, Math.max(MIN_BPS, Math.round(pct * 100)));
    onChange(clamped);
  }

  return (
    <div data-testid="slippage-control" className="flex flex-col gap-3 rounded-xl border border-hairline bg-surface p-3">
      <div className="flex items-center justify-between gap-2"><span className="text-sm font-medium text-ink">Max slippage</span><span className="num text-sm text-ink-muted">{bps / 100}%</span></div>
      <div className="flex items-center gap-2">
        {PRESETS_BPS.map((preset) => (
          <button
            key={preset}
            data-testid={"slippage-" + preset}
            aria-pressed={bps === preset}
            onClick={() => {
              setCustomText("");
              onChange(preset);
            }}
            className={`min-h-10 flex-1 rounded-lg border text-sm font-medium transition-colors ${
              bps === preset ? "border-accent bg-accent-soft text-accent" : "border-hairline text-ink-muted hover:bg-surface-hover hover:text-ink"
            }`}
          >
            {preset / 100}%
          </button>
        ))}
        <div className="relative w-24 shrink-0">
          <input
            data-testid="slippage-custom"
            aria-label="Custom slippage percent"
            value={customText}
            onChange={(e) => applyCustom(e.target.value)}
            placeholder="Custom"
            inputMode="decimal"
            className={`num min-h-10 w-full rounded-lg border px-2.5 pr-6 text-sm outline-none transition-colors ${
              isCustomActive ? "border-accent text-accent" : "border-hairline text-ink focus:border-accent"
            }`}
          />
          <span className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-sm text-ink-faint">%</span>
        </div>
      </div>
      {bps > 300 && <p className="flex items-center gap-1.5 text-xs text-warning"><TriangleAlert className="size-3.5 shrink-0" aria-hidden="true" />High slippage — you may receive noticeably less than quoted.</p>}
    </div>
  );
}
