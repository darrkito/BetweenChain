import type { Page } from "@playwright/test";

export type PreviewMock = { status?: number; body?: object; onRequest?: (url: URL) => void };
export const previewBody = {
  destAmountFormatted: "0.241067145", destAmountUsd: "14.975179",
  feeBreakdown: [{ label: "Relay (swap & delivery)", bps: 25, amountUsd: "0.04" }],
  autoRefuelAvailable: false, route: [{ label: "Relay (swap & delivery)", engine: "relay" }],
  routeAudit: { priceImpactPct: -0.81, timeEstimateSeconds: 1, dexLabels: [] },
};
const sol = "So11111111111111111111111111111111111111112";
const usdc = "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v";
const zero = "0x0000000000000000000000000000000000000000";
const token = (chainId: number, address: string, symbol: string, name: string, decimals: number, isNative: boolean) =>
  ({ chainId, address, symbol, name, decimals, isNative, logoURI: "/icon-192.png", verified: true, source: "featured" });
export const tokens = [
  token(792703809, "11111111111111111111111111111111", "SOL", "Solana", 9, true), token(792703809, usdc, "USDC", "USD Coin", 6, false),
  token(42161, zero, "ETH", "Ether", 18, true), token(42161, "0xaf88d065e77c8cC2239327C5EDb3A432268e5831", "USDC", "USD Coin", 6, false),
  token(8453, zero, "ETH", "Ether", 18, true), token(1, zero, "ETH", "Ether", 18, true),
];
export const chains = [[792703809, "Solana"], [1, "Ethereum"], [8453, "Base"], [42161, "Arbitrum"]].map(([id, displayName]) => {
  const native = tokens.find((t) => t.chainId === id && t.isNative)!;
  return { id, name: displayName, displayName, iconUrl: "/icon-192.png", vmType: id === 792703809 ? "svm" : "evm", nativeCurrency: { symbol: native.symbol, address: native.address, decimals: native.decimals }, featuredTokens: tokens.filter((t) => t.chainId === id).map((t) => ({ ...t, id: t.address })) };
});
const png = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=", "base64");

export async function installSwapMocks(page: Page, opts: { preview?: PreviewMock } = {}) {
  await page.route("**/*", async (route) => {
    const url = new URL(route.request().url());
    if (url.hostname !== "localhost" && url.hostname !== "127.0.0.1") {
      if (route.request().resourceType() === "image") return route.fulfill({ contentType: "image/png", body: png });
      return route.abort();
    }
    if (!url.pathname.startsWith("/api/")) return route.continue();
    if (url.pathname === "/api/img") return route.fulfill({ contentType: "image/png", body: png });
    let body: object = {};
    let status = 200;
    switch (url.pathname) {
      case "/api/tokens/chains": body = { chains }; break;
      case "/api/tokens/list": {
        const term = (url.searchParams.get("term") ?? "").toLowerCase();
        body = { tokens: tokens.filter((t) => t.chainId === Number(url.searchParams.get("chainId")) && [t.symbol, t.name, t.address].some((v) => v.toLowerCase().includes(term))) }; break;
      }
      case "/api/tokens/price": body = { solUsdPrice: 62 }; break;
      case "/api/tokens/mint-prices": body = { prices: { [sol]: 62, [usdc]: 1 } }; break;
      case "/api/tokens/evm-price": body = { price: url.searchParams.get("address")?.toLowerCase() === zero ? 1500 : 1 }; break;
      case "/api/tokens/balances": body = { balances: [] }; break;
      case "/api/auth/session": body = { solanaPubkey: null, evmVerifiedAddress: null }; status = 401; break;
      case "/api/quote/preview": opts.preview?.onRequest?.(url); body = opts.preview?.body ?? previewBody; status = opts.preview?.status ?? 200; break;
    }
    return route.fulfill({ status, json: body });
  });
}
