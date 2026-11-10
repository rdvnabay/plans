/**
 * Ortak sorgu anahtarları (Cross-feature query keys).
 *
 * MOB-03: Alan ekranları veya paylaşılan yardımcılar (useRefreshAfterSave)
 * diğer modüllerin barrel/ekran dosyalarını import etmek yerine ortak
 * sorgu kök ve anahtarlarını buradan tüketir.
 */

export const dashboardQueryKey = ["dashboard", "summary"] as const;

export const activityQueryKey = ["activity"] as const;
