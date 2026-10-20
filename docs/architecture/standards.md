# PersonalHub – Mühendislik & Kod Kalitesi Standartları (Architecture & Standards)

Bu doküman, PersonalHub monorepo projesindeki tüm geliştirme süreçlerinde uyulması zorunlu olan mimari prensipleri, tasarım desenlerini ve kodlama kurallarını tanımlar.

---

## 1. Mimari Prensipler

### 1.1 SOLID Prensipleri
* **S (Single Responsibility Principle - Tek Sorumluluk):**
  * Bir fonksiyon veya bileşen yalnızca tek bir işi yapmalıdır.
  * UI bileşeni veri formatlama veya karmaşık hesaplama yapmaz; hesaplama `packages/shared` içerisindeki saf (pure) fonksiyonlara veya custom hook'lara delege edilir.
* **O (Open/Closed Principle - Açık/Kapalı):**
  * Modül yapıları yeni özelliklere açık, mevcut koda müdahale etmeye kapalı olmalıdır.
  * Yeni bir modül (örn. Spor, Kitap) eklenirken çekirdek `StudySession` motoru bozulmaz; `ModuleType` ve konfigürasyon üzerinden genişletilir.
* **L (Liskov Substitution Principle - Liskov Değişimi):**
  * Modül adaptörleri ve servis arayüzleri birbirinin yerine sorunsuz geçebilmelidir.
* **I (Interface Segregation Principle - Arayüz Ayrımı):**
  * Devasa, şişkin `interface` yapıları yasaktır. İhtiyaç duyulan spesifik prop'lar küçük arayüzler (`Props`) halinde parçalanır.
* **D (Dependency Inversion Principle - Bağımlılıkların Tersine Çevrilmesi):**
  * Üst seviye modüller alt seviye uygulamalara doğrudan bağımlı olamaz; arayüzler (interfaces/types) üzerinden haberleşir.

### 1.2 DRY (Don't Repeat Yourself) & KISS (Keep It Simple, Stupid)
* **DRY:** İş mantığı, matematiksel skorlamalar (mastery score, SM-2 vb.) ve doğrulama şemaları asla frontend ve backend'de ayrı ayrı yazılmaz. Tek adres: `packages/shared`.
* **KISS:** İhtiyaç duyulmayan erken optimizasyonlardan ve karmaşık soyutlamalardan kaçınılır.

---

## 2. İsimlendirme Standartları (Naming Conventions)

| Varlık Türü | Kural | Örnek |
| :--- | :--- | :--- |
| **Bileşenler (Components)** | `PascalCase` | `StudySessionCard.tsx`, `ProgressBar.tsx` |
| **Custom Hooks** | `camelCase` (`use` ön ekiyle) | `useStudySession.ts`, `useMasteryScore.ts` |
| **Yardımcı Fonksiyonlar (Utils)** | `camelCase` (Fiil ile başlayan) | `calculateProgress.ts`, `formatDuration.ts` |
| **Değişkenler & Özellikler** | `camelCase` (Açıklayıcı) | `totalMinutes`, `isSessionActive` |
| **Boolean Değişkenler** | `is`, `has`, `should`, `can` | `isLoading`, `hasError`, `canSubmit` |
| **Sabitler (Constants)** | `UPPER_SNAKE_CASE` | `MAX_SESSION_DURATION`, `MODULE_COLORS` |
| **Tipler & Arayüzler** | `PascalCase` | `StudySession`, `SubjectProgress` |
| **Zod Şemaları** | `PascalCase` (`Schema` son ekiyle) | `StudySessionSchema`, `BookInputSchema` |
| **Veritabanı Modelleri** | `PascalCase` (Prisma) | `StudySession`, `Goal` |

> ❌ **Yasak:** `data1`, `temp`, `val`, `fn`, `obj` gibi belirsiz kısaltmalar kesinlikle kullanılamaz.

---

## 3. Kod Yapısı ve TypeScript Standartları

1. **`any` Kullanımı Kesinlikle Yasaktır:**
   * Bilinmeyen tipler için `unknown` kullanılır ve tip daraltma (type narrowing) uygulanır.
2. **Fonksiyon Tanımları:**
   * Yan etkisiz (pure) iş mantığı fonksiyonları her zaman açık dönüş tipi (`explicit return type`) içermelidir:
     ```typescript
     // ✅ Doğru
     export function calculateMastery(duration: number, correct: number): number { ... }
     
     // ❌ Yanlış
     export const calculateMastery = (duration: any, correct: any) => { ... }
     ```
3. **Erken Dönüş (Early Return) Prensibi:**
   * Derin `if-else` blokları yerine koruyucu koşullarla (guard clauses) erken çıkış yapılır.
4. **Bileşen Organizasyonu:**
   ```
   1. Imports (Harici kütüphaneler -> Paylaşımlı paketler -> Yerel bileşenler/tipler)
   2. Types / Interfaces
   3. Component Tanımı
   4. State & Hooks
   5. Event Handlers
   6. Render (JSX)
   ```

---

## 4. Git & Değişiklik Yönetimi Kuralları

Conventional Commits standardı zorunludur:
* `feat(exams): add live timer to exam study session`
* `fix(shared): correct boundary check in mastery calculation`
* `refactor(mobile): extract session card into shared component`
* `test(shared): add unit tests for SM-2 algorithm`
* `docs(arch): update engineering standards and solid guide`
