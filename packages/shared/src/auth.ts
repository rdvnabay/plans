/**
 * Hesap formu kuralları. API'deki ASP.NET Identity parola politikasıyla aynıdır (en az 12 karakter,
 * büyük/küçük harf, rakam, sembol); istemci aynı kuralı önceden göstererek gereksiz istekleri önler.
 * Sunucu her zaman son sözü söyler.
 */
export const PASSWORD_MIN_LENGTH = 12;

export type PasswordRule = { key: "length" | "lower" | "upper" | "digit" | "symbol"; label: string; met: boolean };

export function passwordRules(password: string): PasswordRule[] {
  return [
    { key: "length", label: `En az ${PASSWORD_MIN_LENGTH} karakter`, met: password.length >= PASSWORD_MIN_LENGTH },
    { key: "lower", label: "Küçük harf", met: /\p{Ll}/u.test(password) },
    { key: "upper", label: "Büyük harf", met: /\p{Lu}/u.test(password) },
    { key: "digit", label: "Rakam", met: /\d/.test(password) },
    { key: "symbol", label: "Sembol (!, ?, * gibi)", met: /[^\p{L}\d]/u.test(password) },
  ];
}

export function isStrongPassword(password: string): boolean {
  return passwordRules(password).every(rule => rule.met);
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
