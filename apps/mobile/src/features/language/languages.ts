/** Seçilebilir diller (ISO 639-1 kodu, Türkçe adı, bayrak). Kod API'deki profil kimliğidir. */
export const LANGUAGE_CATALOG: readonly { code: string; name: string; flag: string }[] = [
  { code: "en", name: "İngilizce", flag: "🇬🇧" },
  { code: "de", name: "Almanca", flag: "🇩🇪" },
  { code: "fr", name: "Fransızca", flag: "🇫🇷" },
  { code: "es", name: "İspanyolca", flag: "🇪🇸" },
  { code: "it", name: "İtalyanca", flag: "🇮🇹" },
  { code: "pt", name: "Portekizce", flag: "🇵🇹" },
  { code: "nl", name: "Felemenkçe", flag: "🇳🇱" },
  { code: "ru", name: "Rusça", flag: "🇷🇺" },
  { code: "ar", name: "Arapça", flag: "🇸🇦" },
  { code: "fa", name: "Farsça", flag: "🇮🇷" },
  { code: "zh", name: "Çince", flag: "🇨🇳" },
  { code: "ja", name: "Japonca", flag: "🇯🇵" },
  { code: "ko", name: "Korece", flag: "🇰🇷" },
  { code: "el", name: "Yunanca", flag: "🇬🇷" },
  { code: "sv", name: "İsveççe", flag: "🇸🇪" },
  { code: "pl", name: "Lehçe", flag: "🇵🇱" },
];

/** CEFR seviyeleri ve kısa, anlaşılır açıklamaları. */
export const LEVELS: readonly { value: string; label: string; detail: string }[] = [
  { value: "A1", label: "A1", detail: "Yeni başlıyorum" },
  { value: "A2", label: "A2", detail: "Temel ifadeleri anlıyorum" },
  { value: "B1", label: "B1", detail: "Günlük konularda idare ediyorum" },
  { value: "B2", label: "B2", detail: "Rahatça sohbet edebiliyorum" },
  { value: "C1", label: "C1", detail: "Akıcı ve esnek kullanıyorum" },
  { value: "C2", label: "C2", detail: "Ana dile yakın" },
];
