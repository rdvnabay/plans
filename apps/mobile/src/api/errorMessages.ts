import { ACTIVE_LOCALE, DEFAULT_LOCALE, type AppLocale } from "@/i18n/locale";

/**
 * API hata kodlarının kullanıcıya gösterilen karşılıkları.
 *
 * Sunucu metin değil kararlı bir `code` ve `params` döndürür; metin burada üretilir. Böylece metin değişikliği sunucu
 * dağıtımı gerektirmez ve aynı kod farklı istemcilerde farklı biçimde gösterilebilir. Sunucudaki başlık ve ayrıntı
 * yalnız yedektir: katalogda karşılığı olmayan kodda istemci sunucunun metnine düşer.
 *
 * Kaynak katalog Türkçedir (`DEFAULT_LOCALE`); anahtar listesi buradan türer. Yeni bir dil `AppLocale`'a eklendiğinde
 * `catalogs` eksik katalogla, katalog da eksik anahtarla derlenmez.
 */
const tr = {
  "Validation.Failed": "Girdiğin bilgileri kontrol edip tekrar dene.",
  "Validation.Invalid": "Girilen değer geçersiz; alanı kontrol et.",
  "Common.NotFound": "İstenen kayıt bulunamadı.",
  "Common.Conflict": "Kayıt başka bir yerde değişti. Güncel hali alıp tekrar dene.",
  "Auth.Unauthorized": "Devam etmek için giriş yapmalısın.",
  "Auth.Forbidden": "Bu işlem için yetkin yok.",
  "Server.Unexpected": "Beklenmeyen bir hata oluştu. Destek kodu: {{traceId}}",
  "Auth.Credentials.Invalid": "E-posta veya şifre hatalı.",
  "Auth.Account.LockedOut": "Çok fazla hatalı deneme yapıldı. Birkaç dakika sonra tekrar dene.",
  "Auth.Session.Expired": "Oturumun süresi doldu. Lütfen yeniden giriş yap.",
  "Auth.Unauthenticated": "Oturum bulunamadı. Lütfen yeniden giriş yap.",
  "Auth.Code.Invalid": "Kod geçersiz ya da süresi dolmuş. Yeni kod isteyebilirsin.",
  "Auth.Google.NotConfigured": "Google ile giriş şu an kullanılamıyor. E-posta ve şifreyle giriş yap.",
  "Auth.Google.IdentityRejected": "Google hesabı doğrulanamadı. Tekrar dene.",
  "Auth.Google.AccountCreationFailed": "Google hesabıyla hesap oluşturulamadı. E-posta ve şifreyle kaydolmayı dene.",
  "Auth.Google.LinkFailed": "Google hesabı bağlanamadı. Başka bir hesapla dene.",
  "Books.Book.NotFound": "Kitap bulunamadı.",
  "Goals.Goal.NotFound": "Hedef bulunamadı.",
  "Budget.Entry.NotFound": "Bütçe kaydı bulunamadı.",
  "Islam.Category.NotFound": "İslam kategorisi bulunamadı.",
  "Islam.Topic.NotFound": "Konu bulunamadı.",
  "Islam.StudyNote.NotFound": "Çalışma notu bulunamadı.",
  "Languages.VocabularyCard.NotFound": "Kelime kartı bulunamadı.",
  "Languages.LanguageProfile.NotFound": "Dil profili bulunamadı.",
  "Sports.SportSession.NotFound": "Spor seansı bulunamadı.",
  "RecurringPlans.RecurringPlan.NotFound": "Tekrarlayan plan bulunamadı.",
  "StudySessions.StudySession.NotFound": "Çalışma oturumu bulunamadı.",
  "Exams.Subject.NotFound": "Sınav dersi bulunamadı.",
  "Exams.Topic.NotFound": "Sınav konusu bulunamadı.",
  "Exams.Goal.NotFound": "Sınav hedefi bulunamadı.",
  "Exams.Goal.AlreadyExists": "Bu tür, kapsam ve dönem için zaten bir hedef var.",
  "Courses.Course.NotFound": "Ders bulunamadı.",
  "Courses.Slot.NotFound": "Ders yuvası bulunamadı.",
  "Courses.Slot.PeriodOutOfRange": "Seçilen ders saati günlük toplam ders sayısını aşıyor.",
  "Tech.Phase.NotFound": "Teknoloji aşaması bulunamadı.",
  "Tech.Topic.NotFound": "Teknoloji konusu bulunamadı.",
  "Tech.Resource.NotFound": "Teknoloji kaynağı bulunamadı.",
  "Tech.Project.NotFound": "Teknoloji projesi bulunamadı.",
  "DailyTimeline.Activity.NotFound": "Günlük plan bulunamadı.",
  "Health.WeightMeasurement.NotFound": "Kilo ölçümü bulunamadı.",
  "Health.DailySteps.NotFound": "Adım kaydı bulunamadı.",
  "Books.Book.ReadingSessionNotFound": "Okuma kaydı bulunamadı.",
  "Books.Book.NoteContentRequired": "Not içeriği boş olamaz.",
  "Books.Book.NotePageOutOfRange": "Sayfa numarası ({{page}}) kitabın toplam sayfa sayısını ({{totalPages}}) aşamaz.",
  "Books.Book.CycleRequiresCompletedBook": "Yeni okuma turu yalnızca bitirilmiş bir kitap için başlatılabilir.",
} as const;

/** Katalog anahtarları: Türkçe katalog tek kaynaktır, yeni kod önce buraya eklenir. */
export type ErrorMessageKey = keyof typeof tr;

type ErrorCatalog = Record<ErrorMessageKey, string>;

/** Dil başına eksiksiz katalog. `AppLocale` büyüdüğünde burada eksik dil derlenmez. */
const catalogs: Record<AppLocale, ErrorCatalog> = {
  tr,
};

/** Çözümleme sırası: etkin dil → varsayılan dil. Bulunamazsa `undefined` (sunucu metnine düşülür). */
function templateFor(code: string): string | undefined {
  const active: Record<string, string> = catalogs[ACTIVE_LOCALE];
  if (Object.hasOwn(active, code)) return active[code];

  const fallback: Record<string, string> = catalogs[DEFAULT_LOCALE];
  return Object.hasOwn(fallback, code) ? fallback[code] : undefined;
}

/**
 * Kodu ve parametreleri kullanıcı metnine çevirir. Kod katalogda yoksa ya da zorunlu bir parametre eksikse
 * `undefined` döner; çağıran sunucunun `detail`/`title` alanına veya genel mesaja düşer.
 */
export function translateErrorCode(code: string | undefined, params?: Record<string, unknown>): string | undefined {
  if (!code) return undefined;
  const template = templateFor(code);
  if (template === undefined) return undefined;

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
