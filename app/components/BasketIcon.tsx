import { CircleDot, Bot, Hexagon, Feather, type LucideIcon } from "lucide-react";
import type { BasketIconName } from "@/lib/content/baskets";

const ICONS: Record<BasketIconName, LucideIcon> = { "circle-dot": CircleDot, bot: Bot, hexagon: Hexagon, feather: Feather };

export function BasketIcon({ name, className = "size-5 text-accent" }: { name: BasketIconName; className?: string }) {
  const Icon = ICONS[name];
  return <Icon className={className} aria-hidden="true" />;
}
