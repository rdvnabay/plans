import { apiBaseUrl } from "./config";
import { API_URL_MISSING_MESSAGE, ApiTimeoutError, MobileApiError, NETWORK_ERROR_MESSAGE } from "./errors";

/** Sunucunun kendi sınırı 30 sn; mobilde kullanıcı daha erken bilgilendirilir. */
const REQUEST_TIMEOUT_MS = 15_000;

/** Gövdesi tamamen okunmuş yanıt; gövdesiz yanıtta `text` boştur. */
export type ApiResponse = { status: number; ok: boolean; text: string };

/**
 * API'ye tek istek. Zaman aşımı bağlantıyı ve gövde okumayı birlikte kapsar: expo/fetch yanıtı başlıklar gelince
 * döndürüp gövdeyi sonradan akıttığı için yalnız başlıkları beklemek askıda kalan gövdeyi yakalamaz.
 * Bağlantı hatası ve zaman aşımı kullanıcıya gösterilecek `MobileApiError` olur; HTTP hata kodları olduğu gibi döner.
 */
export async function fetchApi(path: string, init: Omit<RequestInit, "signal"> = {}): Promise<ApiResponse> {
  if (!apiBaseUrl) throw new MobileApiError(API_URL_MISSING_MESSAGE);
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    const response = await fetch(`${apiBaseUrl}${path}`, { ...init, signal: controller.signal });
    return { status: response.status, ok: response.ok, text: await response.text() };
  } catch {
    throw controller.signal.aborted ? new ApiTimeoutError() : new MobileApiError(NETWORK_ERROR_MESSAGE);
  } finally {
    clearTimeout(timeout);
  }
}
