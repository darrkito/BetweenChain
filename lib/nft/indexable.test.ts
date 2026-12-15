import { describe, expect, it } from "vitest";
import { INDEXABLE_COLLECTIONS, SITEMAP_COLLECTIONS, isIndexableCollection } from "./indexable";

describe("SITEMAP_COLLECTIONS", () => {
  it("contains exactly five collections per network with no duplicates", () => {
    const networks = Object.values(SITEMAP_COLLECTIONS);
    expect(networks.length).toBeGreaterThan(0);
    for (const collections of networks) expect(collections).toHaveLength(5);
    const collections = networks.flat();
    expect(new Set(collections).size).toBe(collections.length);
  });

  it("makes every sitemap collection indexable", () => {
    for (const collection of Object.values(SITEMAP_COLLECTIONS).flat()) {
      const [vendor, slug] = collection.split("/");
      expect(isIndexableCollection(vendor, slug)).toBe(true);
    }
  });
});

describe("isIndexableCollection", () => {
  it("keeps existing collections indexable and rejects unknown collections", () => {
    expect(INDEXABLE_COLLECTIONS.has("magiceden/mad_lads")).toBe(true);
    expect(Object.values(SITEMAP_COLLECTIONS).flat()).not.toContain("magiceden/mad_lads");
    expect(isIndexableCollection("magiceden", "mad_lads")).toBe(true);
    expect(isIndexableCollection("unknown", "unknown")).toBe(false);
  });
});
