import Link from "next/link";

/** Brand mark (2026-12-09): a solid "source" block flowing into an outlined "destination" block — value moving between chains. */
export function BrandMark({ size = 28, className }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true" className={className}>
      <rect width="32" height="32" rx="8" fill="var(--accent)" />
      <rect x="7" y="7" width="11.5" height="11.5" rx="3" fill="var(--accent-ink)" />
      <rect x="13.5" y="13.5" width="11.5" height="11.5" rx="3" stroke="var(--accent-ink)" strokeWidth="2.5" />
    </svg>
  );
}

export function Wordmark({ className = "" }: { className?: string }) {
  return (
    <span className={`whitespace-nowrap text-[15px] font-semibold tracking-tight text-ink ${className}`}>
      Blockchains<span className="text-accent">.Click</span>
    </span>
  );
}

export function BrandLink() {
  return (
    <Link href="/" className="flex shrink-0 items-center gap-2 rounded-lg" aria-label="Blockchains.Click home">
      <BrandMark size={28} className="shrink-0" />
      <Wordmark />
    </Link>
  );
}
