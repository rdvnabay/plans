/**
 * Uygulamanın dil kimliği. Yeni bir dil eklenirken önce buraya yazılır: `AppLocale` birleşimine eklenen her dil için
 * katalog ve `Accept-Language` eşlemesi derleme zamanında zorunlu olur.
 *
 * Bugün yalnız Türkçe vardır; cihaz dilini izlemek (`expo-localization`) ayrı bir karar gerektirir.
 */
export type AppLocale = "tr";

/** Varsayılan dil. Her katalog bu dilde eksiksiz olmalıdır; eksik anahtar Türkçe metinle kapanır. */
export const DEFAULT_LOCALE: AppLocale = "tr";

/** Etkin dil. Şimdilik sabittir; dil seçimi eklendiğinde tek değişecek yer burasıdır. */
export const ACTIVE_LOCALE: AppLocale = DEFAULT_LOCALE;

/**
 * Sunucuya gönderilen `Accept-Language` değeri (BCP-47). Değer, sunucunun desteklediği kültür kodlarıyla birebir
 * aynıdır (`tr`, `en`); eşleşmeyen dilde sunucu varsayılanına düşer.
 */
export const ACCEPT_LANGUAGE: Record<AppLocale, string> = {
  tr: "tr",
};

/** Etkin dilin sunucuya bildirilecek değeri. */
export const ACCEPT_LANGUAGE_HEADER = ACCEPT_LANGUAGE[ACTIVE_LOCALE];
