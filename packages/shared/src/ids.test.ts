import { describe, expect, it } from "vitest";
import { createUuid, isUuid, toUuid, uuidFromString } from "./ids";

describe("kimlikler", () => {
  it("geçerli ve farklı UUID'ler üretir", () => {
    const first = createUuid();
    expect(isUuid(first)).toBe(true);
    expect(first[14]).toBe("4");
    expect(createUuid()).not.toBe(first);
  });

  it("aynı metinden aynı UUID'yi türetir", () => {
    const id = uuidFromString("kural@2026-10-19");
    expect(isUuid(id)).toBe(true);
    expect(uuidFromString("kural@2026-10-19")).toBe(id);
    expect(uuidFromString("kural@2026-10-20")).not.toBe(id);
  });

  it("UUID olanı korur, olmayanı çevirir", () => {
    const id = createUuid();
    expect(toUuid(id.toUpperCase())).toBe(id);
    expect(toUuid("lz3k-abc8")).toBe(uuidFromString("lz3k-abc8"));
  });
});
