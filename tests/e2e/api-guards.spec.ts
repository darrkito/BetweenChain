import { test, expect } from "@playwright/test";

test("API guards", async ({ request }, testInfo) => {
  test.skip(testInfo.project.name !== "chromium");
  for (const [path, data] of [["/api/quote", {}], ["/api/swap", {}], ["/api/bridge", { swapId: "13846c7f-73ac-4ea8-ba2d-13785f627965" }], ["/api/bridge/confirm", {}]] as const) {
    expect((await request.post(path, { data })).status()).toBe(401);
  }
  expect((await request.get("/api/quote/preview")).status()).toBe(400);
  expect((await request.get("/api/quote/preview?sourceMint=x&sourceAmount=abc&destChainId=1&destToken=x")).status()).toBe(400);
  const response = await request.get("/api/quote/preview?sourceChainId=42161&sourceMint=0x0000000000000000000000000000000000000000&sourceAmount=0&destChainId=792703809&destToken=SOL");
  expect(response.status()).toBe(200); expect((await response.json()).destAmountFormatted).toBe("0");
});
