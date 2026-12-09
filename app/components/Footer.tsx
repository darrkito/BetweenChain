import { BrandMark, Wordmark } from "@/app/components/BrandMark";
import Link from "next/link";
import { SocialXLink } from "@/app/components/SocialXLink";
import { MORE_TOOLS } from "@/lib/content/moreTools";

// 2026-08-05 (SEO/landing-page overhaul) — this app had zero footer
// anywhere before this. Real internal-linking value (every real route,
// crawlable from every page since this renders in the root layout, not
// just the landing page) — same principle /home/darrkito/
// luvory-genius-generator's own footer nav follows.
//
// 2026-08-11 (site-wide conversion/retention pass) — real gap found and
// fixed: this only ever linked 5 of the app's 22 real routes, missing
// /dashboard specifically — arguably the single highest-retention-value
// page in the whole app (points/referrals/push-notification opt-in) had no
// footer link anywhere. MORE_TOOLS (lib/content/moreTools.ts) is the same
// shared list the homepage's "More tools" section renders, so this can't
// drift into listing a different set than the homepage does.
const LINKS: Array<{ href: string; label: string }> = [
  { href: "/swap", label: "Swap" },
  { href: "/nft", label: "NFT Marketplace" },
  { href: "/dashboard", label: "Rewards" },
  { href: "/faq", label: "FAQ" },
  { href: "/blog", label: "Blog" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

export function Footer() {
  return (
    <footer className="mx-auto mt-auto w-full max-w-5xl px-6 py-8">
      <div className="flex flex-col gap-4 border-t border-hairline pt-6">
        <nav className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 sm:justify-start">
          {LINKS.map((link) => (
            <Link key={link.href} href={link.href} className="text-sm text-ink-muted transition-colors hover:text-accent">
              {link.label}
            </Link>
          ))}
        </nav>
        <nav className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 sm:justify-start">
          {MORE_TOOLS.map((tool) => (
            <Link
              key={tool.href}
              href={tool.href}
              className="flex items-center gap-1 text-xs text-ink-faint transition-colors hover:text-accent"
            >
              <tool.icon className="size-3.5" aria-hidden="true" />
              {tool.label}
            </Link>
          ))}
        </nav>

        <div className="flex flex-col items-center gap-4 pt-2 sm:flex-row sm:justify-between">
          <div className="flex items-center gap-2">
            <BrandMark size={20} className="shrink-0" />
            <Wordmark className="text-sm text-ink-muted" />
          </div>

          <div className="flex items-center gap-3">
            {/* Added 2026-08-19 (SEO checklist audit) -- real gap, no
                Privacy/Terms links anywhere on the site before this. */}
            <Link href="/openapi.json" className="text-xs text-ink-faint transition-colors hover:text-accent">
              API
            </Link>
            <Link href="/security" className="text-xs text-ink-faint transition-colors hover:text-accent">
              Security
            </Link>
            <Link href="/privacy" className="text-xs text-ink-faint transition-colors hover:text-accent">
              Privacy
            </Link>
            <Link href="/terms" className="text-xs text-ink-faint transition-colors hover:text-accent">
              Terms
            </Link>
            <SocialXLink className="text-ink-faint transition-colors hover:text-accent" />
            <p className="text-xs text-ink-faint">© {new Date().getFullYear()} Blockchains.Click</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
