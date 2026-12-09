import Link from "next/link";
import { ShieldCheck, Lock, Receipt, BookOpen } from "lucide-react";

/** Plain, verifiable trust statements shown under the swap card (2026-12-09 redesign). */
export function SwapTrustRow() {
  const item = "flex items-start gap-2.5";
  const icon = "mt-0.5 size-4 shrink-0 text-ink-faint";
  return (
    <ul className="flex flex-col gap-2.5 px-1 text-[13px] leading-snug text-ink-muted">
      <li className={item}><ShieldCheck className="mt-0.5 size-4 shrink-0 text-success" aria-hidden="true" /><span><span className="font-medium text-ink">Non-custodial.</span> Funds only move when you sign in your own wallet.</span></li>
      <li className={item}><Lock className={icon} aria-hidden="true" /><span>Destination address is locked at quote time and re-verified before every swap completes. <Link href="/blog/swap-security-101" className="font-medium text-accent hover:underline">How it works</Link></span></li>
      <li className={item}><Receipt className={icon} aria-hidden="true" /><span>Every fee is shown before you sign. Routed by Jupiter on Solana and Relay across chains.</span></li>
      <li className={item}><BookOpen className={icon} aria-hidden="true" /><Link href="/blog/how-cross-chain-swaps-work" className="font-medium text-ink-muted hover:text-ink hover:underline">How cross-chain swaps work</Link></li>
    </ul>
  );
}
