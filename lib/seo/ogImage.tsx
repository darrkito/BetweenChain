import { ImageResponse } from "next/og";
import type { ReactNode } from "react";

export const OG_IMAGE_SIZE = { width: 1200, height: 630 };

function Mark() {
  return (
    <svg width="56" height="56" viewBox="0 0 32 32">
      <rect width="32" height="32" rx="8" fill="#0b5ce8" />
      <rect x="7" y="7" width="11.5" height="11.5" rx="3" fill="#ffffff" />
      <rect x="13.5" y="13.5" width="11.5" height="11.5" rx="3" fill="none" stroke="#ffffff" strokeWidth="2.5" />
    </svg>
  );
}

function Card({ children }: { children: ReactNode }) {
  return (
    <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", position: "relative", padding: 72, backgroundColor: "#f6f7f9", fontFamily: "sans-serif" }}>
      <div style={{ position: "absolute", top: 40, right: 40, bottom: 40, left: 40, border: "1px solid #e3e6ea" }} />
      <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
        <Mark />
        <div style={{ display: "flex", fontSize: 30, fontWeight: 700, color: "#0b0d12" }}>
          Blockchains<span style={{ color: "#0b5ce8" }}>.Click</span>
        </div>
      </div>
      {children}
    </div>
  );
}

export function renderOgImage() {
  return new ImageResponse(
    <Card>
      <div style={{ display: "flex", marginTop: 50, fontSize: 76, fontWeight: 700, color: "#0b0d12", letterSpacing: -2, lineHeight: 1.05, maxWidth: 900 }}>
        Swap any token across 40+ chains.
      </div>
      <div style={{ display: "flex", marginTop: 24, fontSize: 32, color: "#4a515e" }}>
        Non-custodial. Destination locked at quote time. Every fee shown before you sign.
      </div>
      <div style={{ display: "flex", marginTop: "auto", fontSize: 24, color: "#5f6673" }}>blockchains.click</div>
    </Card>,
    { ...OG_IMAGE_SIZE },
  );
}

export function renderDustRecoveredOgImage(params: { amountUsd: string; tokenCount: number }) {
  return new ImageResponse(
    <Card>
      <div style={{ display: "flex", marginTop: 72, fontSize: 40, color: "#0b5ce8", fontWeight: 600 }}>Dust Recovered</div>
      <div style={{ display: "flex", marginTop: 12, fontSize: 108, fontWeight: 700, color: "#0b0d12" }}>${params.amountUsd}</div>
      <div style={{ display: "flex", marginTop: 8, fontSize: 32, color: "#4a515e" }}>
        unlocked from {params.tokenCount} stranded token{params.tokenCount === 1 ? "" : "s"}
      </div>
    </Card>,
    { ...OG_IMAGE_SIZE },
  );
}

export function renderBlogOgImage(post: { title: string; category: string; chains?: Array<{ label: string; iconUrl: string }> }) {
  return new ImageResponse(
    <Card>
      <div style={{ display: "flex", alignItems: "center", gap: 24, marginTop: 64 }}>
        <div style={{ display: "flex", color: "#0b5ce8", fontSize: 24, fontWeight: 600, letterSpacing: 2, textTransform: "uppercase" }}>{post.category}</div>
        {post.chains && post.chains.length === 2 && (
          <div style={{ display: "flex", alignItems: "center", gap: 12, fontSize: 28, fontWeight: 600, color: "#0b0d12" }}>
            {/* eslint-disable-next-line @next/next/no-img-element -- Satori renders remote images directly. */}
            <img src={post.chains[0].iconUrl} width={40} height={40} style={{ borderRadius: 999 }} alt="" />
            <span>{post.chains[0].label}</span>
            <svg width="28" height="28" viewBox="0 0 28 28" fill="none"><path d="M4 14h19M16 7l7 7-7 7" stroke="#5f6673" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
            {/* eslint-disable-next-line @next/next/no-img-element -- Satori renders remote images directly. */}
            <img src={post.chains[1].iconUrl} width={40} height={40} style={{ borderRadius: 999 }} alt="" />
            <span>{post.chains[1].label}</span>
          </div>
        )}
      </div>
      <div style={{ display: "flex", marginTop: 36, fontSize: 60, fontWeight: 700, lineHeight: 1.1, color: "#0b0d12", maxWidth: 1000 }}>{post.title}</div>
    </Card>,
    { ...OG_IMAGE_SIZE },
  );
}
