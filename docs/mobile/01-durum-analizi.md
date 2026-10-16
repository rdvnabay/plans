# 01 — Mobil Uygulama Durum Analizi

> Tarih: 2026-10-16 · Kapsam: `apps/mobile` (çalışma kopyasındaki commit edilmemiş değişiklikler dahil), `packages/*`, `apps/api` entegrasyonu.

## 1. Özet

`apps/mobile` ("Rota") çalışan bir Expo Router kabuğuna ve web modüllerinin büyük bölümüne karşılık gelen ilk ekranlara sahip. Ancak ürün, **günlük planlama → hedef → çalışma** akışı etrafında değil, web'deki modül listesinin mobil kopyası olarak kurgulanmış. Kimlik doğrulama, çevrimdışı çalışma, bildirim, test, hata izleme ve dağıtım altyapısı yok. Kapalı beta için en büyük engeller: **gerçek kullanıcı oturumu (yalnızca geliştirme misafir başlığı var)**, **testsiz/lint'siz kod tabanı** ve **erişilebilirlik borcu**.

## 2. Teknoloji (mevcut)

| Alan | Durum |
|---|---|
| Çatı | Expo SDK 57 (`expo@~57.0.26`), React Native 0.86, React 19.2, New Architecture (zorunlu) |
| Navigasyon | Expo Router, typed routes; 5 görünür sekme (Genel, Takipler, İstatistik, Takvim, Profil) + 6 gizli modül ekranı |
| Stil | `StyleSheet` + `src/theme.ts` (yalnız açık tema; `userInterfaceStyle: "light"`) |
| Veri | `src/api/client.ts` içinde elle yazılmış `fetch` sarmalayıcısı; ekranlarda `useEffect` + `useState` ile veri çekme (TanStack Query yok) |
| Yerel durum | `AsyncStorage` (modül tercihleri, Takvim ekranındaki gün planı) |
| Paylaşılan paketler | `@personalhub/api-client` (yalnızca DTO tipleri kullanılıyor), `@personalhub/shared` (tipler), `@personalhub/ui-tokens` (bağımlılık var ama kullanılmıyor; web'e özel string değerler) |
| Kalite araçları | Yalnızca `tsc --noEmit`. ESLint, test, Prettier uyumu, Sentry yok |
| Dağıtım | `eas.json` yok; Expo Go ile LAN üzerinden geliştirme |

> Expo SDK 58 (RN 0.88) 15 Ekim 2026'da yayımlandı; yeni Expo Go yalnızca SDK 58'i destekleyecek. Bkz. [02-arastirma.md §5.1](02-arastirma.md).

## 3. Ekran envanteri

| Ekran | Satır | Veri kaynağı | Not |
|---|---:|---|---|
| `index` (Genel) | ~280 | API `/dashboard/summary` | Özet + son aktiviteler; çok sayıda 10–11 px metin |
| `exams` | ~280 | API müfredat/özet/analitik/oturum | Konu seçimi + çalışma kaydı formu; en olgun ekran |
| `library` | ~280 | API `/books` | Liste + okuma seansı kaydı; kitap CRUD yok |
| `timeline` (Takvim) | 33 (çok uzun satırlar) | **Yalnızca AsyncStorage** | API'de `/api/v1/daily-timeline/{date}` olmasına rağmen cihazda kalıyor; elle "SS:DD" metin girişi |
| `stats`, `sports`, `language`, `islam`, `budget` | 35–50 | API | İnce dilimler; çoğu salt görüntüleme |
| `more` (Takipler), `settings` (Profil) | 80–115 | Yerel tercihler | Modül aç/kapat, saat dilimi |

**Hedefler (goals) için mobil ekran yok**; API'de `GoalsController` (CRUD) mevcut. Görev/Inbox, alışkanlık, odak zamanlayıcısı, hatırlatma kavramları hiç yok.

## 4. API ve paket entegrasyonu

- API, ASP.NET Identity **bearer token** kullanıyor (`/api/v1/auth` altında `MapIdentityApi`: `login`, `refresh`, `register`…, rate-limit'li). Misafir şeması (`X-PersonalHub-Guest`) **yalnızca Development** ortamında aktif. Mobil istemci her isteğe misafir başlığı koyuyor → üretim/test sunucusunda çalışmaz.
- `packages/api-client` web'e bağımlı (`sessionStorage`, `window`); mobil yalnızca tiplerini alabiliyor ve tüm uç noktaları `src/api/client.ts` içinde tekrar yazıyor (DRY ihlali).
- Hata modeli: `MobileApiError(message, status)`; timeout, retry, iptal (AbortController) ve 401 → refresh akışı yok.
- `EXPO_PUBLIC_API_BASE_URL` yalnızca `.env` ile; build profiline göre ortam ayrımı yok.

## 5. Tasarım ve erişilebilirlik bulguları

- `textMuted` (#7E8D83) beyaz yüzey üzerinde 3.49:1, arka plan (#F6F8F5) üzerinde 3.26:1 kontrast → **WCAG AA 4.5:1 altında**; çok sayıda ikincil metin bu rengi kullanıyor.
- 9–11 px yazı boyutu 40+ yerde (sekme etiketi 10 px, metrik etiketi 11 px). Android'de 200% font ölçeğinde kesilme riski.
- `accessibilityLabel` kullanımı yok denecek kadar az (16 dosyada toplam 9); ikon-only düğmeler (ör. "×") etiketsiz ya da 48dp hedefin altında.
- Koyu tema yok; tema token'ları `ui-tokens` ile senkron değil (web koyu, mobil açık yeşil palet).
- Saat girişi serbest metin (`09:00`), tarih/saat seçici yok; hızlı giriş, kaydırma eylemleri, haptik yok.
- Bileşenler tek satıra sıkıştırılmış (okunabilirlik ve diff kalitesi düşük).

## 6. Kalite ve süreç bulguları

- Kök `lint-staged` ESLint çağırıyor ama ESLint hiçbir pakette kurulu değil; kök Prettier yapılandırması kurulu olmayan `prettier-plugin-tailwindcss` eklentisine işaret ediyor (Prettier kökten çalıştırılınca hata veriyor). Husky hook'ları kurulu değil (`.husky/` yok).
- Kod tabanının fiili stili (çift tırnak, noktalı virgül) kök `.prettierrc` ile çelişiyor.
- CI'da `pnpm lint/test` mobil için hiçbir şey çalıştırmıyor (script yok).
- `docs/mobile/expo-roadmap.md` modül-modül port planı; ürün akışı, kapalı beta ve kalite kapıları açısından eksik → [05-sprint-plani.md](05-sprint-plani.md) ile değiştirildi.

## 7. Güçlü yanlar (korunacak)

- Expo Router + typed routes, güncel SDK/New Architecture, `@/` alias'ı.
- `MobilePreferences` içindeki iyimser güncelleme + geri alma deseni.
- Yükleniyor/hata/boş durum bileşenleri (`Loading`, `InlineError`) ve Türkçe, yönlendirici hata mesajları.
- Sınav modülünün API ile uçtan uca akışı.

## 8. Sonuç → Öncelikler

1. Gerçek oturum (Identity bearer + refresh, SecureStore) ve platform bağımsız API çekirdeği.
2. Kalite tabanı: ESLint, Jest + RNTL, Sentry, CI, development build, EAS profilleri. *(Sprint 0'da kuruldu, bkz. [07-gelistirme-sureci.md](07-gelistirme-sureci.md).)*
3. Ürünü "Bugün" akışı etrafında yeniden kurgulamak: Inbox + hızlı ekleme → zaman blokları → odak → gün kapanışı.
4. Çevrimdışı-öncelikli veri katmanı (SQLite + outbox).
5. Tasarım sistemi: `ui-tokens/native`, koyu tema, AA kontrast, 48dp hedefler.
