/**
 * API hata kodlarının kullanıcıya gösterilen karşılıkları.
 *
 * Sunucu metin değil kararlı bir `code` ve `params` döndürür; metin burada üretilir. Böylece metin değişikliği
 * sunucu dağıtımı gerektirmez ve aynı kod farklı istemcilerde farklı biçimde gösterilebilir.
 * İkinci dil eklenirse katalog `Record<Locale, …>` yapısına çevrilir ve sözlük `SupportedLocale` birleşimiyle
 * derleme zamanında denetlenir; bugün yalnız Türkçe vardır.
 */
const messages: Record<string, string> = {
  "Validation.Failed": "Girdiğin bilgileri kontrol edip tekrar dene.",
  "Validation.Invalid": "Girilen değer geçersiz; alanı kontrol et.",
  "Common.NotFound": "İstenen kayıt bulunamadı.",
  "Common.Conflict": "Kayıt başka bir yerde değişti. Güncel hali alıp tekrar dene.",
  "Auth.Unauthorized": "Devam etmek için giriş yapmalısın.",
  "Auth.Forbidden": "Bu işlem için yetkin yok.",
  "Server.Unexpected": "Beklenmeyen bir hata oluştu. Destek kodu: {{traceId}}",
  "Books.Book.NotFound": "Kitap bulunamadı.",
  "Books.Book.ReadingSessionNotFound": "Okuma kaydı bulunamadı.",
  "Books.Book.NoteContentRequired": "Not içeriği boş olamaz.",
  "Books.Book.NotePageOutOfRange": "Sayfa numarası ({{page}}) kitabın toplam sayfa sayısını ({{totalPages}}) aşamaz.",
  "Books.Book.CycleRequiresCompletedBook": "Yeni okuma turu yalnızca bitirilmiş bir kitap için başlatılabilir.",
};

/**
 * Kodu ve parametreleri kullanıcı metnine çevirir. Kod katalogda yoksa ya da zorunlu bir parametre eksikse
 * `undefined` döner; çağıran sunucunun Türkçe `detail`/`title` alanına veya genel mesaja düşer.
 */
export function translateErrorCode(code: string | undefined, params?: Record<string, unknown>): string | undefined {
  if (!code || !Object.hasOwn(messages, code)) return undefined;
  const template = messages[code];

  let missing = false;
  const text = template.replace(/\{\{(\w+)\}\}/g, (_, key: string) => {
    const value = params?.[key];
    if (typeof value !== "string" && typeof value !== "number") {
      missing = true;
      return "";
    }
    return String(value);
  });

  return missing ? undefined : text;
}
