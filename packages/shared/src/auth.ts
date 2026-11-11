/**
 * Hesap formu kuralları ve şifre politikası (NIST SP 800-63B standardı).
 * Minimum 10 karakter; karmaşıklık zorunluluğu yok, dinamik güç (Zayıf/Orta/Güçlü) değerlendirmesi var.
 * Sunucu her zaman son sözü söyler.
 */
export const PASSWORD_MIN_LENGTH = 10;

export type PasswordStrengthLevel = "weak" | "medium" | "strong";

export type PasswordStrength = {
  level: PasswordStrengthLevel;
  score: number; // 0: boş/çok zayıf, 1: zayıf, 2: orta, 3: güçlü
  label: string; // "Zayıf" | "Orta" | "Güçlü"
};

/**
 * Şifrenin tahmin gücünü hesaplar.
 * Uzunluk, karakter çeşitliliği ve ardışık/tekrarlı desenlere göre Zayıf / Orta / Güçlü derecesi üretir.
 */
export function evaluatePasswordStrength(password: string): PasswordStrength {
  if (!password || password.length === 0) {
    return { level: "weak", score: 0, label: "Zayıf" };
  }

  let score = 0;

  // Uzunluk katkısı
  if (password.length >= 16) {
    score += 3;
  } else if (password.length >= 12) {
    score += 2;
  } else if (password.length >= PASSWORD_MIN_LENGTH) {
    score += 1;
  }

  // Karakter çeşitliliği (küçük harf, büyük harf, rakam, sembol veya boşluk)
  const hasLower = /\p{Ll}/u.test(password);
  const hasUpper = /\p{Lu}/u.test(password);
  const hasDigit = /\d/.test(password);
  const hasSymbolOrSpace = /[^\p{L}\d]/u.test(password);

  const diversity = Number(hasLower) + Number(hasUpper) + Number(hasDigit) + Number(hasSymbolOrSpace);
  if (diversity >= 3) {
    score += 2;
  } else if (diversity >= 2) {
    score += 1;
  }

  // Cezalar: aynı karakterin peş peşe 3+ tekrarı veya 14 karakterden kısa salt rakam
  const hasRepetition = /(.)\1{2,}/.test(password);
  const isAllNumbers = /^\d+$/.test(password);

  if (hasRepetition) {
    score = Math.max(0, score - 1);
  }
  if (isAllNumbers && password.length < 14) {
    score = Math.max(0, score - 1);
  }

  // Asgari uzunluk karşılanmıyorsa veya skor düşükse Zayıf
  if (password.length < PASSWORD_MIN_LENGTH || score <= 1) {
    return { level: "weak", score: 1, label: "Zayıf" };
  }
  if (score <= 3) {
    return { level: "medium", score: 2, label: "Orta" };
  }
  return { level: "strong", score: 3, label: "Güçlü" };
}

export type PasswordRule = { key: "length"; label: string; met: boolean };

export function passwordRules(password: string): PasswordRule[] {
  return [
    { key: "length", label: `En az ${PASSWORD_MIN_LENGTH} karakter`, met: password.length >= PASSWORD_MIN_LENGTH },
  ];
}

export function isStrongPassword(password: string): boolean {
  return password.length >= PASSWORD_MIN_LENGTH;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function normalizeEmail(email: string): string {
  return email.trim();
}

export function isValidEmail(email: string): boolean {
  const value = normalizeEmail(email);
  return value.length <= 254 && EMAIL_PATTERN.test(value);
}

/** E-postayla gelen tek kullanımlık kod: 6 rakam (boşluklar yok sayılır). */
export function normalizeCode(code: string): string {
  return code.replace(/\s+/g, "");
}

export function isValidCode(code: string): boolean {
  return /^\d{6}$/.test(normalizeCode(code));
}
