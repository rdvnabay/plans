# ADR 0004: Web istemcisinin kaldırılması ve mobil öncelikli ürün

- Durum: Kabul edildi
- Tarih: 2026-10-19
- Yerini aldığı: [ADR 0001](0001-frontend-standards-adoption.md)

## Bağlam

Repoda iki istemci vardı: React/Vite web uygulaması (`apps/web`) ve Expo mobil uygulaması (`apps/mobile`). Ürünün günlük kullanımı (Bugün akışı, plan, kayıt, ritüeller) mobilde gelişiyor; aynı özelliği iki istemcide tutmak her işi ikiye katlıyor ve web'e özel kod (Tailwind bileşenleri, tarayıcı oturum saklaması, CSS token'ları) mobil işi yavaşlatıyor.

## Karar

Ürün mobil öncelikli tasarlanır; tek istemci `apps/mobile`'dır. Web istemcisi ve ona ait her şey kaldırıldı:

- `apps/web` ve Docker Compose `web` servisi, `VITE_API_URL` ayarı.
- Yalnızca web'in kullandığı `@personalhub/ui` paketi.
- `@personalhub/api-client` içindeki tarayıcıya bağlı istemci (`sessionStorage`/`window`); paket yalnızca DTO tiplerini taşır.
- `@personalhub/ui-tokens` içindeki CSS string token'ları; paket yalnızca React Native token'larını sunar.
- API Development CORS listesindeki Vite origin'leri; commitlint'teki `web` ve `ui` scope'ları.

Tarihî dokümanlar (durum analizleri, denetim raporları, eski yol haritaları) o günkü durumu anlattığı için değiştirilmedi.

## Sonuçlar

- (+) Her özellik tek istemcide yapılır; paylaşılan paketler platform bağımsız kalır.
- (+) Bağımlılık ve CI yüzeyi küçülür (Vite, Tailwind, React DOM 18 zinciri gider).
- (−) Tarayıcıdan erişim yok. İleride gerekirse önce Expo'nun web hedefi değerlendirilir; ayrı bir web uygulaması yeni bir ADR gerektirir.
- CORS altyapısı yapılandırmaya bağlı kalır; boş allowlist tarayıcı origin'lerine izin vermez, native istemciyi etkilemez.
