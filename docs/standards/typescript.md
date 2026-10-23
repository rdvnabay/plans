# TypeScript standardı

_`apps/mobile` ve `packages/*` · Ortak TypeScript kuralları; mobile özgü kurallar [mobile.md](mobile.md)'de_

## 1. İlkeler

- **Tek sorumluluk.** Bir fonksiyon veya bileşen tek iş yapar. UI bileşeni veri biçimlemez ve karmaşık hesap yapmaz; hesap `packages/shared`'daki saf fonksiyonlara veya hook'lara gider.
- **Genişletilebilirlik.** Yeni alan (modül) eklemek mevcut akışı bozmaz; `ModuleType` ve yapılandırma üzerinden genişletilir.
- **Küçük arayüzler.** Şişkin `interface` yerine ihtiyaç kadar `Props`.
- **Bağımlılık yönü.** Ekranlar somut ağ çağrısı yapmaz; `features/<alan>/api.ts` ve `src/api/client.ts` üzerinden konuşur.
- **DRY.** İstemci tarafı iş mantığı, skorlar ve doğrulama şemaları tek yerde, `packages/shared`'dadır. Backend .NET olduğu için bu paketi kullanmaz; sunucunun doğrulaması son sözdür, istemci doğrulaması yalnız kullanıcı deneyimi içindir.
- **KISS ve YAGNI.** İhtiyaç doğmadan soyutlama, erken optimizasyon ve altyapı (i18n, feature flag, global store) eklenmez.

## 2. İsimlendirme

| Varlık | Kural | Örnek |
|---|---|---|
| Bileşen | PascalCase | `StudySessionCard.tsx` |
| Hook | camelCase, `use` önekli | `useDayPlan.ts` |
| Yardımcı fonksiyon | camelCase, fiille başlar | `calculateProgress`, `formatDuration` |
| Değişken ve özellik | camelCase, açıklayıcı | `totalMinutes` |
| Boolean | `is`, `has`, `should`, `can` | `isLoading`, `hasError` |
| Sabit | UPPER_SNAKE_CASE | `MAX_SESSION_MINUTES` |
| Tip ve arayüz | PascalCase | `StudySession` |
| Zod şeması | PascalCase + `Schema` | `BookInputSchema` |

`data1`, `temp`, `val`, `fn`, `obj` gibi belirsiz adlar kullanılmaz.

## 3. Tip güvenliği

| ID | Önem | Kural |
|---|---|---|
| TS-01 | K | `strict` açık; `any` yasak (ESLint hata). Bilinmeyen tip `unknown` ile alınır ve daraltılır. |
| TS-02 | Y | Dış veri (API yanıtı, cihaz depolaması) tipine güvenilmeden kullanılmaz: sözleşme tipleri `@personalhub/api-client`'tan gelir, depolamadan okunan veri doğrulanır. |
| TS-03 | Y | Dışa açılan saf fonksiyonların dönüş tipi açıktır. |
| TS-04 | Y | `@ts-ignore` yok; `@ts-expect-error` ve non-null `!` yalnız gerekçe yorumuyla. |
| TS-05 | O | Derin `if-else` yerine koruyucu koşul ve erken dönüş. |

```typescript
// Doğru
export function calculateMastery(durationMinutes: number, correct: number): number { … }

// Yanlış
export const calculateMastery = (duration: any, correct: any) => { … }
```

## 4. Dosya düzeni

Bileşen dosyasında sıra: import'lar (harici → `@personalhub/*` → yerel) · tipler · bileşen · state ve hook'lar · olay işleyicileri · JSX. Dosya başına tek ana bileşen; bileşen yaklaşık 200 satırı geçerse bölünür.

## 5. Paylaşılan paketler (`packages/*`)

- Paketler platformdan bağımsızdır: `react-native`, Expo veya tarayıcı API'si import etmez (`ui-tokens/native` yalnız değer üretir).
- Paketler yalnız `exports` haritasındaki girişlerden tüketilir (ör. `@personalhub/ui-tokens/native`); `src/` içine derin import ve klasör içi barrel dosyası yok.
- Ortak TypeScript ayarı `@personalhub/typescript-config`'tir; paketler onu `devDependencies` ile alır ([ADR 0005](../adr/0005-monorepo-layout.md)).
- `@personalhub/shared`: saf iş mantığı ve doğrulama şemaları. `@personalhub/api-client`: API sözleşme tipleri ([api-http.md](api-http.md) §9). `@personalhub/ui-tokens`: tasarım token'ları ([ui-ux.md](ui-ux.md)).
- Kalite kapısı: `pnpm --filter <paket> type-check`. Ortak TS ayarı değişince kullananlar denetlenir: `pnpm --filter "...^@personalhub/typescript-config" type-check`.

## 6. Biçim

Prettier kökteki tek `.prettierrc.json` ile (çift tırnak, noktalı virgül, 120 sütun); `pre-commit` hook’u staged dosyalara uygular. `pnpm format:check` yerelde çalıştırılır. Markdown ve `apps/api` Prettier dışındadır. Tek satıra sıkıştırılmış bileşen yazılmaz.
