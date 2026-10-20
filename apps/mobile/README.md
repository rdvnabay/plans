# İvme

PersonalHub'ın Expo tabanlı Android/iOS istemcisidir. İvme; planlama, hedefler ve farklı kişisel gelişim alanlarının takibini tek yerde birleştirir. Yukarı doğru kısalan üç hareket izi küçük kazanımları, noktalı “İ”den türetilen odak noktası da uzun vadeli amacı temsil eder. Sıcak mercan ve kayısı tonları kömür grisi ile buluşarak sade, enerjik bir kimlik oluşturur. PersonalHub API'sine bağlanır.

## Yerel Android geliştirme

1. `apps/mobile/.env.example` dosyasını `apps/mobile/.env` olarak kopyalayın.
2. `EXPO_PUBLIC_API_BASE_URL` boş bırakılabilir: geliştirmede uygulama API'ye Metro'nun yayın yaptığı bilgisayarın IP'si ve `5000` portu üzerinden bağlanır; Wi-Fi değişince `.env` güncellemek gerekmez. Yerel ağ adresi (ör. `http://192.168.1.25:5000`) yazılırsa IP yine Metro'dan alınır, yalnız port ve yol kullanılır; uzak adres (staging vb.) olduğu gibi kalır. `--tunnel` ile çalışırken IP alınamaz, uzak bir adres girin. API Metro'dan farklı bir makinede koşuyorsa `EXPO_PUBLIC_API_HOST_FROM_METRO=false` ile değiştirmeyi kapatın.
3. API'yi proje kökünden erişilebilir başlatın: `dotnet run --urls "http://0.0.0.0:5000"`.
4. Bilgisayar ile Android telefonun aynı ağa bağlı olduğundan emin olun; Windows Güvenlik Duvarı'nda API ve Expo geliştirme portlarına yerel ağ izni verin.
5. Monorepo kökünde paketleri kurduktan sonra `pnpm --filter @personalhub/mobile start` komutunu çalıştırın ve terminaldeki QR kodunu Android Expo Go ile tarayın.

Telefona erişim açılan API adresi yalnızca geliştirme içindir. Üretim ortamında HTTPS kullanın ve API adresini uygulama build konfigürasyonuna göre belirleyin. `.env` dosyası gizli/ortama özel bilgi içerebilir; repoya eklemeyin.

## Kalite kapıları

```bash
pnpm --filter @personalhub/mobile lint
pnpm --filter @personalhub/mobile type-check
pnpm --filter @personalhub/mobile test
```

Planlama, teknoloji kararları, sprintler ve kurallar: [docs/mobile/README.md](../../docs/mobile/README.md). Ajan/geliştirici kuralları: [CLAUDE.md](CLAUDE.md).

## Telefonda deneme (Expo Go)

1. Telefona Play Store'dan **Expo Go** kurun ve açın (Eylül 2026'dan beri Expo hesabıyla giriş istiyor).
2. Yukarıdaki "Yerel Android geliştirme" adımlarıyla API'yi ve `.env` adresini hazırlayın; telefon ve bilgisayar aynı Wi‑Fi'da olmalı.
3. `pnpm --filter @personalhub/mobile start` → terminaldeki QR kodu Expo Go ile tarayın.
4. Kontrol listesi: alt sekmeler (Bugün · Plan · + · Aktiviteler · Alanlar), + ile blok ekleme, bloğu tamamlama, Alanlar → her alan ekranında kayıt girme ve **Android geri tuşu**, sistem yazı boyutunu en büyüğe alıp kırpılma olmadığını görme, TalkBack ile + düğmesine ulaşma.

**Olası engel:** Expo Go'nun yeni sürümü yalnızca SDK 58'i destekliyor. "Project is incompatible with this version of Expo Go" uyarısı alırsanız iki yol var: Sprint 1'in ilk işi olan SDK 58 yükseltmesini öne almak ya da development build (`pnpm --filter @personalhub/mobile build:dev`, EAS hesabı gerekir) kurmak.

## Uygulama yapısı

- `app/`: yalnızca Expo Router rotaları; her dosya `src/features/*` altındaki ekranı dışa aktarır.
  - `(tabs)/`: **Bugün** (`index`), **Plan**, **Aktiviteler** (`activity`), **Alanlar** (`areas`); ortadaki **+** Hızlı ekle panelini açar.
  - Alan ekranları (`exams`, `library`, `sports`, `language`, `islam`, `budget`) ve `profile`: geri düğmeli yığın sayfaları.
- `src/features/<alan>/`: ekran + `api.ts` (TanStack Query sorgu/mutasyonları). Kayıttan sonra alanın verisi, Bugün özeti ve Aktiviteler listesi otomatik tazelenir.
- `src/features/plan/`: günlük plan deposu (cihazda), blok formu, hafta şeridi.
- `src/components/ui/`: ortak bileşenler (ScreenHeader, Card, Button, Chip/SegmentedControl, NumberStepper, CompactCounter, Sheet, StatTile, QueryState …).
- `src/api/client.ts`: mobil API istemcisi (misafir başlığı yalnızca geliştirme API'sinde çalışır; gerçek oturum S1'de).
- Tasarım token'ları `@personalhub/ui-tokens/native`; saf hesaplar `@personalhub/shared` (`day-plan`, `habit-consistency`).

**Alan ekranı deseni:** geri + başlık → 2–3 özet sayaç → bölüm seçici (Kaydet/Çalış/Oku · Geçmiş · İstatistik) → klavyesiz form (adımlayıcı, hazır değer çipleri) → sonuç mesajı.
