import Link from "next/link";
import { MORE_TOOLS } from "@/lib/content/moreTools";
import { SwapTrustRow } from "@/app/components/SwapTrustRow";

export function SwapPageFallback() {
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-col gap-4 p-4 sm:p-6">
      <div className="mx-auto flex w-full min-w-0 max-w-[480px] flex-col gap-4 pt-2 sm:pt-6">
        <div className="min-w-0 px-1"><h1 className="font-display text-2xl text-ink">Swap</h1><p className="mt-1 text-sm text-ink-muted">Any token across Solana, Ethereum, Base, Arbitrum and 40+ more chains.</p></div>
        <div className="rounded-2xl border border-hairline bg-surface p-5"><p className="text-sm text-ink-muted">Connect a wallet to get a live quote and swap tokens across Solana, Ethereum and 40+ more chains.</p></div>
        <SwapTrustRow />
      </div>
      <div className="mx-auto flex w-full min-w-0 max-w-[480px] flex-col gap-3 pt-4">
        <h2 className="px-1 text-sm font-semibold text-ink">More tools</h2>
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
          {MORE_TOOLS.map((tool) => (
            <Link key={tool.href} href={tool.href} className="flex min-h-20 flex-col items-center justify-center gap-2 rounded-xl border border-hairline bg-surface px-2 py-3 text-center transition-colors hover:bg-surface-hover">
              <tool.icon className="size-5 text-ink-muted" aria-hidden="true" />
              <span className="text-xs font-medium text-ink-muted">{tool.label}</span>
            </Link>
          ))}
        </div>
      </div>
    </main>
  );
}
