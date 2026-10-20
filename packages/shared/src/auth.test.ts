import { describe, expect, it } from "vitest";
import { isStrongPassword, isValidCode, isValidEmail, passwordRules } from "./auth";

describe("passwordRules", () => {
  it("API parola politikasının her kuralını ayrı raporlar", () => {
    const unmet = passwordRules("kisa")
      .filter(rule => !rule.met)
      .map(rule => rule.key);
    expect(unmet).toEqual(["length", "upper", "digit", "symbol"]);
  });

  it("Türkçe harfleri büyük/küçük harf olarak sayar", () => {
    expect(isStrongPassword("İstanbul-şehri-2026")).toBe(true);
    expect(isStrongPassword("ıstanbul-şehri-2026")).toBe(false);
  });
});

describe("isValidEmail", () => {
  it("baştaki/sondaki boşluğu yok sayar, eksik alan adını reddeder", () => {
    expect(isValidEmail("  ayse@example.com ")).toBe(true);
    expect(isValidEmail("ayse@example")).toBe(false);
    expect(isValidEmail("ayse example.com")).toBe(false);
  });
});

describe("isValidCode", () => {
  it("6 rakamı kabul eder, araya giren boşlukları yok sayar", () => {
    expect(isValidCode("123 456")).toBe(true);
    expect(isValidCode("12345")).toBe(false);
    expect(isValidCode("12a456")).toBe(false);
  });
});
