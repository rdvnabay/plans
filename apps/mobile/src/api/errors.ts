import { translateErrorCode } from "./errorMessages";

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
export const OFFLINE_MESSAGE = "Çevrimdışısın — değişiklikler bağlantı gelince eşitlenecek";
export const BACK_ONLINE_MESSAGE = "Yeniden çevrimiçisin.";
export const API_URL_MISSING_MESSAGE = "API adresi ayarlanmamış. apps/mobile/.env dosyasını kontrol edin.";

/** Sunucu süresinde yanıt vermedi; istek iptal edildi. */
export class ApiTimeoutError extends MobileApiError {
  constructor() {
    super(TIMEOUT_ERROR_MESSAGE);
    this.name = "ApiTimeoutError";
  }
}

/**
 * Tekrar denemekle düzelebilecek hata: yanıt alınamadı (bağlantı kopması), 408, 429 veya 5xx. Zaman aşımı hariç
 * (kullanıcı zaten uzun bekledi); diğer 4xx'ler tekrarla değişmez, 401'i istemci kendisi yeniler.
 */
export function isTransientError(error: unknown): boolean {
  if (!(error instanceof MobileApiError) || error instanceof ApiTimeoutError) return false;
  const { status } = error;
  return status === undefined || status === 408 || status === 429 || status >= 500;
}

type ProblemDetails = {
  code?: string;
  params?: Record<string, unknown>;
  title?: string;
  detail?: string;
  traceId?: string;
  errors?: Record<string, string[]>;
};

// Framework'ün İngilizce varsayılan başlıkları kullanıcıya gösterilmez; Türkçe metin detail'den veya yedekten gelir.
const FRAMEWORK_TITLES = new Set([
  "Bad Request",
  "Unauthorized",
  "Payment Required",
  "Forbidden",
  "Not Found",
  "Method Not Allowed",
  "Not Acceptable",
  "Request Timeout",
  "Conflict",
  "Gone",
  "Payload Too Large",
  "Unsupported Media Type",
  "Unprocessable Entity",
  "Too Many Requests",
  "Internal Server Error",
  "Not Implemented",
  "Bad Gateway",
  "Service Unavailable",
  "Gateway Timeout",
]);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** API'nin Problem Details gövdesinden kullanıcıya gösterilecek ilk anlamlı mesajı çıkarır. */
export function readProblemMessage(body: string, fallback: string): string {
  try {
    const problem = JSON.parse(body) as ProblemDetails;
    const validation = isRecord(problem.errors)
      ? Object.values(problem.errors)
          .flat()
          .filter((message): message is string => typeof message === "string")
      : [];
    if (validation.length > 0) return validation.join("\n");

    const code = typeof problem.code === "string" ? problem.code : undefined;
    const params = isRecord(problem.params) ? problem.params : undefined;
    const translated = translateErrorCode(code, { ...params, traceId: problem.traceId });
    if (translated) return translated;

    const title = typeof problem.title === "string" && !FRAMEWORK_TITLES.has(problem.title) ? problem.title : undefined;
    return (typeof problem.detail === "string" && problem.detail) || title || fallback;
  } catch {
    return fallback;
  }
}
