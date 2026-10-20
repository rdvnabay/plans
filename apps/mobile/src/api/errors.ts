export class MobileApiError extends Error {
  constructor(
    message: string,
    public readonly status?: number
  ) {
    super(message);
    this.name = "MobileApiError";
  }
}

// Geliştirmede (Expo Go + yerel API) en sık neden budur; üretimde kullanıcıyı yanılttığı için gösterilmez.
const CONNECTION_ADVICE = __DEV__
  ? "API'nin çalıştığını ve telefonla bilgisayarın aynı ağda olduğunu kontrol et."
  : "Bağlantını kontrol edip yeniden dene.";

export const NETWORK_ERROR_MESSAGE = `Sunucuya ulaşılamadı. ${CONNECTION_ADVICE}`;
export const TIMEOUT_ERROR_MESSAGE = `Sunucu zamanında yanıt vermedi. ${CONNECTION_ADVICE}`;
export const API_URL_MISSING_MESSAGE = "API adresi ayarlanmamış. apps/mobile/.env dosyasını kontrol edin.";

/** Sunucu süresinde yanıt vermedi; istek iptal edildi. */
export class ApiTimeoutError extends MobileApiError {
  constructor() {
    super(TIMEOUT_ERROR_MESSAGE);
    this.name = "ApiTimeoutError";
  }
}

type ProblemDetails = { title?: string; detail?: string; errors?: Record<string, string[]> };

/** API'nin Problem Details gövdesinden kullanıcıya gösterilecek ilk anlamlı mesajı çıkarır. */
export function readProblemMessage(body: string, fallback: string): string {
  try {
    const problem = JSON.parse(body) as ProblemDetails;
    const validation = problem.errors ? Object.values(problem.errors).flat().filter(Boolean) : [];
    if (validation.length > 0) return validation.join("\n");
    return problem.detail || problem.title || fallback;
  } catch {
    return fallback;
  }
}
