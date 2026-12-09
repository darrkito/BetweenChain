import { test, expect, type Page } from "@playwright/test";
import { installSwapMocks, previewBody } from "./fixtures/swapMocks";

const arbSol = "/swap?sell=arbitrum&buy=solana";
const solBase = "/swap?sell=solana&buy=base";
async function amount(page: Page, path = arbSol, value = "0.01") {
  await page.goto(path);
  await expect(page.getByTestId("buy-token-pill")).not.toContainText("Select token");
  await page.getByTestId("sell-amount").fill(value);
}
async function pick(page: Page, side: "sell" | "buy", chain: string, token: string) {
  await page.getByTestId(`${side}-token-pill`).click();
  await page.getByPlaceholder("Search chains").fill(chain);
  await page.getByRole("button", { name: new RegExp(`^${chain}\\s`) }).click();
  await page.getByRole("button", { name: new RegExp(`^${token}\\s`) }).click();
}

test.describe("swap", () => {
  test.beforeEach(async ({ page }) => { await installSwapMocks(page); });
  test("loads with defaults", async ({ page }) => {
    await page.goto("/swap");
    await expect(page.getByRole("heading", { level: 1, name: "Swap" })).toBeVisible();
    await expect(page.getByTestId("sell-token-pill")).toContainText("SOL");
    await expect(page.getByTestId("buy-token-pill")).toContainText("Select token");
    await expect(page.getByTestId("swap-cta")).toHaveText("Connect wallet");
  });
  test("no horizontal overflow", async ({ page }) => {
    await page.goto("/swap"); await expect(page.getByTestId("sell-token-pill")).toContainText("SOL");
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
  });
  test("prefill from URL", async ({ page }) => {
    await page.goto(arbSol); await expect(page.getByTestId("sell-token-pill")).toContainText("ETH");
    await expect(page.getByTestId("sell-token-pill")).toContainText("Arbitrum"); await expect(page.getByTestId("buy-token-pill")).toContainText("SOL");
  });
  test("preview request params + result", async ({ page }) => {
    let url: URL | undefined; await installSwapMocks(page, { preview: { onRequest: (u) => { url = u; } } });
    await amount(page); await expect(page.getByTestId("buy-amount")).toHaveValue(/0\.2410/);
    expect(url?.searchParams.get("sourceChainId")).toBe("42161"); expect(url?.searchParams.get("sourceAmount")).toBe("10000000000000000");
    expect(url?.searchParams.get("destChainId")).toBe("792703809"); expect(url?.searchParams.get("destToken")).toBe("SOL");
    await expect(page.getByTestId("buy-card")).toContainText(/\$14\.9/);
  });
  test("too-small error shown", async ({ page }) => {
    const error = "Amount too small to route — minimum is 0.00001615 ETH.";
    await installSwapMocks(page, { preview: { status: 422, body: { error } } }); await amount(page, arbSol, "0.00001");
    await expect(page.getByTestId("preview-error")).toHaveText(error);
  });
  test("generic error shown", async ({ page }) => {
    const errors: Error[] = []; page.on("pageerror", (e) => errors.push(e));
    const error = "Something went wrong. Please try again.";
    await installSwapMocks(page, { preview: { status: 502, body: { error } } }); await amount(page);
    await expect(page.getByTestId("preview-error")).toHaveText(error); expect(errors).toEqual([]);
  });
  test("no-route error is not called too small", async ({ page }) => {
    const error = "No route available for this pair right now. Try again in a moment or adjust the amount.";
    await installSwapMocks(page, { preview: { status: 503, body: { error } } });
    await amount(page, arbSol, "0.05");
    await expect(page.getByTestId("preview-error")).toHaveText(error);
  });
  test("debounced preview", async ({ page }) => {
    const urls: URL[] = []; await installSwapMocks(page, { preview: { onRequest: (u) => urls.push(u) } });
    await page.goto(arbSol); await expect(page.getByTestId("buy-token-pill")).toContainText("SOL");
    await page.getByTestId("sell-amount").pressSequentially("0.0123", { delay: 40 }); await page.waitForTimeout(1500);
    expect(urls.length).toBeLessThanOrEqual(2); expect(urls.at(-1)?.searchParams.get("sourceAmount")).toBe("12300000000000000");
  });
  test("amount input rejects non-numeric keystrokes", async ({ page }) => {
    await page.goto(arbSol); const input = page.getByTestId("sell-amount");
    await input.pressSequentially("abc"); await expect(input).toHaveValue(""); await input.clear();
    await input.pressSequentially("1.2.3"); await expect(input).toHaveValue("1.23"); await input.clear();
    await input.pressSequentially(",5"); await expect(input).toHaveValue("0.5"); await input.clear();
    await input.fill("0"); await page.waitForTimeout(1000); await expect(page.getByTestId("buy-amount")).toHaveValue("");
  });
  test("flip allowed", async ({ page }) => {
    await page.goto(arbSol); await expect(page.getByTestId("buy-token-pill")).toContainText("SOL"); await page.getByTestId("flip-button").click();
    await expect(page.getByTestId("sell-token-pill")).toContainText("SOL"); await expect(page.getByTestId("buy-token-pill")).toContainText("ETH"); await expect(page.getByTestId("buy-token-pill")).toContainText("Arbitrum");
  });
  test("flip blocked with correct message", async ({ page }) => {
    await page.goto("/swap"); await pick(page, "sell", "Solana", "USDC"); await pick(page, "buy", "Arbitrum", "ETH"); await page.getByTestId("flip-button").click();
    await expect(page.getByTestId("swap-message")).toContainText("Can't flip — USDC on Solana can't be received as a Buy token when selling ETH on Arbitrum.");
    await expect(page.getByTestId("sell-token-pill")).toContainText("USDC"); await expect(page.getByTestId("buy-token-pill")).toContainText("ETH");
  });
  test("token modal: pick chain + token, Escape closes", async ({ page }) => {
    await page.goto("/swap"); await page.getByTestId("buy-token-pill").click(); await page.getByPlaceholder("Search chains").fill("Arb");
    await page.getByRole("button", { name: /^Arbitrum\s/ }).click(); await page.getByRole("button", { name: /^ETH\s/ }).click();
    await expect(page.getByPlaceholder("Search chains")).toBeHidden(); await expect(page.getByTestId("buy-token-pill")).toContainText("ETH"); await expect(page.getByTestId("buy-token-pill")).toContainText("Arbitrum");
    await page.getByTestId("buy-token-pill").click();
    await page.keyboard.press("Escape"); await expect(page.getByPlaceholder("Search chains")).toBeHidden();
  });
  test("buy allowlist hides SPL for EVM origin", async ({ page }) => {
    await page.goto(arbSol); await expect(page.getByTestId("sell-token-pill")).toContainText("ETH"); await page.getByTestId("buy-token-pill").click();
    const modal = page.getByTestId("token-select-modal");
    await modal.getByPlaceholder("Search chains").fill("Solana"); await modal.getByRole("button", { name: /^Solana\s/ }).click();
    await expect(modal.getByRole("button", { name: /^SOL\s/ })).toBeVisible(); await expect(modal.getByRole("button", { name: /^USDC\s/ })).toHaveCount(0);
  });
  test("destination address validation", async ({ page }) => {
    await amount(page, "/swap?sell=solana&buy=arbitrum", "0.1"); const dest = page.getByTestId("dest-address"); await expect(dest).toBeVisible();
    await dest.fill("abc"); await expect(page.getByTestId("dest-address-error")).toContainText("valid EVM address");
    await dest.fill("0x000000000000000000000000000000000000dEaD"); await expect(page.getByTestId("dest-address-error")).toBeHidden();
    await amount(page); await dest.fill("0xabc"); await expect(page.getByTestId("dest-address-error")).toContainText("valid Solana address");
  });
  test("destination placeholder matches chain", async ({ page }) => {
    await amount(page, arbSol, "0.01");
    await expect(page.getByTestId("dest-address")).toHaveAttribute("placeholder", "Solana wallet address");
    await amount(page, "/swap?sell=solana&buy=arbitrum", "0.1");
    await expect(page.getByTestId("dest-address")).toHaveAttribute("placeholder", "0x… wallet address");
  });
  test("slippage presets + custom", async ({ page }) => {
    await page.goto("/swap"); await expect(page.getByTestId("settings-toggle")).toContainText("1%"); await page.getByTestId("settings-toggle").click(); await expect(page.getByTestId("slippage-100")).toHaveAttribute("aria-pressed", "true"); await page.getByTestId("slippage-300").click();
    await expect(page.getByTestId("slippage-300")).toHaveAttribute("aria-pressed", "true"); await expect(page.getByTestId("slippage-100")).toHaveAttribute("aria-pressed", "false");
    await page.getByTestId("slippage-custom").fill("2.5"); for (const p of [50, 100, 300]) await expect(page.getByTestId(`slippage-${p}`)).toHaveAttribute("aria-pressed", "false");
    await page.getByTestId("slippage-300").click(); await expect(page.getByTestId("settings-toggle")).toContainText("3%");
  });
  test("route details", async ({ page }) => {
    await amount(page); await expect(page.getByTestId("route-details-toggle")).toContainText("1 ETH ≈ 24.1067 SOL"); await page.getByTestId("route-details-toggle").click();
    await expect(page.getByText("Relay (swap & delivery)")).toBeVisible(); await expect(page.getByText("0.25%", { exact: false })).toBeVisible();
    for (const text of ["Price impact", "-0.810%", "Est. time", "~1s"]) await expect(page.getByText(text, { exact: true })).toBeVisible();
  });
  test("auto-refuel only when available", async ({ page }) => {
    await installSwapMocks(page, { preview: { body: { ...previewBody, autoRefuelAvailable: true } } }); await amount(page, solBase, "0.1"); await expect(page.getByTestId("auto-refuel")).toBeVisible();
    await installSwapMocks(page); await amount(page); await expect(page.getByTestId("buy-amount")).toHaveValue(/0\.2410/); await expect(page.getByTestId("auto-refuel")).toHaveCount(0);
  });
  test("MEV toggle only for Solana origin", async ({ page }) => {
    await amount(page, solBase, "0.1"); await expect(page.getByTestId("mev-shield")).toBeVisible(); await amount(page); await expect(page.getByTestId("mev-shield")).toHaveCount(0);
  });
  test("connect wallet CTA opens wallet picker", async ({ page }) => {
    await page.goto("/swap"); await page.getByTestId("swap-cta").click(); await expect(page.getByRole("dialog", { name: "Connect a wallet" })).toBeVisible();
  });
  test("primary controls are touch-sized (mobile only)", async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== "mobile-chromium"); await page.goto("/swap"); await expect(page.getByTestId("sell-token-pill")).toContainText("SOL");
    for (const id of ["sell-amount", "sell-token-pill", "buy-token-pill", "flip-button", "swap-cta"]) { const box = await page.getByTestId(id).boundingBox(); expect(box).not.toBeNull(); expect(box!.height).toBeGreaterThanOrEqual(44); expect(box!.width).toBeGreaterThanOrEqual(44); }
  });
  test("flip button shows visible keyboard focus", async ({ page }) => {
    await page.goto("/swap"); await page.keyboard.press("Tab"); const flip = page.getByTestId("flip-button"); await flip.focus();
    expect(await flip.evaluate((el) => { const style = getComputedStyle(el); return style.outlineStyle !== "none" || style.boxShadow !== "none"; })).toBe(true);
  });
  test("no hydration errors on load", async ({ page }) => {
    const errors: string[] = []; page.on("console", (msg) => { if (msg.type() === "error") errors.push(msg.text()); }); await page.goto("/swap");
    expect(errors.filter((e) => /hydration/i.test(e))).toEqual([]);
  });
  test("trust row", async ({ page }) => {
    await page.goto("/swap"); await expect(page.getByText("Non-custodial.")).toBeVisible(); await expect(page.getByRole("link", { name: "How it works" })).toHaveAttribute("href", "/blog/swap-security-101");
  });
  test("high slippage warning", async ({ page }) => {
    await page.goto("/swap"); await page.getByTestId("settings-toggle").click(); await page.getByTestId("slippage-custom").fill("5"); await expect(page.getByText("High slippage", { exact: false })).toBeVisible(); await page.getByTestId("slippage-100").click(); await expect(page.getByText("High slippage", { exact: false })).toBeHidden();
  });
});
