import { describe, expect, it } from "vitest";
import {
  evaluatePasswordStrength,
  isStrongPassword,
  isValidCode,
  isValidEmail,
  PASSWORD_MIN_LENGTH,
  passwordRules,
} from "./auth";

describe("passwordRules & evaluatePasswordStrength", () => {
  it("en az 10 karakter kuralını doğrular", () => {
    expect(PASSWORD_MIN_LENGTH).toBe(10);
    expect(isStrongPassword("123456789")).toBe(false);
    expect(isStrongPassword("1234567890")).toBe(true);
    expect(passwordRules("123456789")[0]?.met).toBe(false);
    expect(passwordRules("1234567890")[0]?.met).toBe(true);
  });

  it("10 karakterden kısa şifreleri Zayıf olarak derecelendirir", () => {
    const strength = evaluatePasswordStrength("kisa");
    expect(strength.level).toBe("weak");
    expect(strength.label).toBe("Zayıf");
  });

  it("10 karakter üstü tek tip veya basit şifreleri Zayıf veya Orta olarak derecelendirir", () => {
    const allNumbers = evaluatePasswordStrength("12345678901");
    expect(["weak", "medium"]).toContain(allNumbers.level);
  });

  it("çeşitlilik veya uzunluk içeren şifreleri Güçlü olarak derecelendirir", () => {
    const strongPassphrase = evaluatePasswordStrength("mavi balik denizde yuzuyor");
    expect(strongPassphrase.level).toBe("strong");
    expect(strongPassphrase.label).toBe("Güçlü");

    const strongComplex = evaluatePasswordStrength("PersonalHub-2026!");
    expect(strongComplex.level).toBe("strong");
    expect(strongComplex.label).toBe("Güçlü");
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
