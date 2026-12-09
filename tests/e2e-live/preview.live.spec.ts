import { test, expect } from "@playwright/test";

const zero = "0x0000000000000000000000000000000000000000";
const sol = "So11111111111111111111111111111111111111112";
for (const [name, sourceChainId, sourceMint, sourceAmount, destChainId, destToken] of [
  ["ETH Arbitrum to SOL", "42161", zero, "10000000000000000", "792703809", "SOL"],
  ["ETH Base to SOL", "8453", zero, "10000000000000000", "792703809", "SOL"],
  ["SOL to ETH Arbitrum", "792703809", sol, "100000000", "42161", zero],
  ["SOL to ETH Ethereum", "792703809", sol, "100000000", "1", zero],
] as const) {
  test(name, async ({ request }) => {
    const params = new URLSearchParams({ sourceChainId, sourceMint, sourceAmount, destChainId, destToken });
    const response = await request.get(`/api/quote/preview?${params}`); expect(response.status()).toBe(200); expect(Number((await response.json()).destAmountFormatted)).toBeGreaterThan(0);
  });
}
test("small amount rejected", async ({ request }) => {
  const params = new URLSearchParams({ sourceChainId: "42161", sourceMint: zero, sourceAmount: "10000000000000", destChainId: "792703809", destToken: "SOL" });
  const response = await request.get(`/api/quote/preview?${params}`); expect(response.status()).toBe(422); expect((await response.json()).error.toLowerCase()).toContain("too small");
});
test("swap page loads", async ({ page }) => { await page.goto("/swap"); await expect(page.getByRole("heading", { level: 1, name: "Swap" })).toBeVisible(); });
