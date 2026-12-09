import type { LucideIcon } from "lucide-react";
import { Eraser, ShoppingBasket, Link2, Timer, Gamepad2 } from "lucide-react";

// Single source of truth for the "power tool" surfaces (Dust Sweeper,
// Baskets, ClickPay, Trigger Orders, Games) — shared between the homepage's
// "More tools" section (app/page.tsx) and Footer.tsx (2026-08-11 site-wide
// pass) so the two never drift into listing different sets, same "one
// source, two outputs" pattern lib/content/faq.ts already uses.
export interface MoreToolLink {
  icon: LucideIcon;
  label: string;
  href: string;
}

export const MORE_TOOLS: MoreToolLink[] = [
  { icon: Eraser, label: "Dust Sweeper", href: "/dust-sweeper" },
  { icon: ShoppingBasket, label: "Portfolio Baskets", href: "/basket" },
  { icon: Link2, label: "ClickPay", href: "/pay/create" },
  { icon: Timer, label: "Trigger Orders", href: "/orders" },
  { icon: Gamepad2, label: "Community Games", href: "/games" },
];
