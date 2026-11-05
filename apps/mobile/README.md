# İvme

PersonalHub'ın Expo tabanlı Android/iOS istemcisidir. İvme; planlama, hedefler ve farklı kişisel gelişim alanlarının takibini tek yerde birleştirir. Yukarı doğru kısalan üç hareket izi küçük kazanımları, noktalı “İ”den türetilen odak noktası da uzun vadeli amacı temsil eder. Sıcak mercan ve kayısı tonları kömür grisi ile buluşarak sade, enerjik bir kimlik oluşturur. PersonalHub API'sine bağlanır.

## Yerel Android geliştirme

1. `apps/mobile/.env.example` dosyasını `apps/mobile/.env` olarak kopyalayın.
2. `EXPO_PUBLIC_API_BASE_URL` boş bırakılabilir: geliştirmede uygulama API'ye Metro'nun yayın yaptığı bilgisayarın IP'si ve `5000` portu üzerinden bağlanır; Wi-Fi değişince `.env` güncellemek gerekmez. Yerel ağ adresi (ör. `http://192.168.1.25:5000`) yazılırsa IP yine Metro'dan alınır, yalnız port ve yol kullanılır; uzak adres (staging vb.) olduğu gibi kalır. `--tunnel` ile çalışırken IP alınamaz, uzak bir adres girin. API Metro'dan farklı bir makinede koşuyorsa `EXPO_PUBLIC_API_HOST_FROM_METRO=false` ile değiştirmeyi kapatın.
3. API'yi telefondan erişilebilir başlatın: `apps/api` içinde `dotnet run --project src/Host/Api/PersonalHub.Api.csproj --urls "http://0.0.0.0:5000"`.
4. Bilgisayar ile Android telefonun aynı ağa bağlı olduğundan emin olun; Windows Güvenlik Duvarı'nda API ve Expo geliştirme portlarına yerel ağ izni verin.
5. Monorepo kökünde paketleri kurduktan sonra `pnpm --filter @personalhub/mobile start` komutunu çalıştırın ve terminaldeki QR kodunu Android Expo Go ile tarayın.

Telefona erişim açılan API adresi yalnızca geliştirme içindir. Üretim ortamında HTTPS kullanın ve API adresini uygulama build konfigürasyonuna göre belirleyin. `.env` dosyası gizli/ortama özel bilgi içerebilir; repoya eklemeyin.

## Kalite kapıları

```bash
pnpm --filter @personalhub/mobile lint
pnpm --filter @personalhub/mobile type-check
```

Testler yerelde veya otomatik iş akışlarında çalıştırılmaz; değişiklikler lint ve tip kontrolüyle doğrulanır.

Kurallar ve kararlar: [docs/README.md](../../docs/README.md) (mobil için [docs/standards/mobile.md](../../docs/standards/mobile.md)). Sprint ve backlog: [GitHub Projects](https://github.com/users/rdvnabay/projects/9).

## Telefonda deneme (Expo Go)

1. Telefona Play Store'dan **Expo Go** kurun ve açın (Eylül 2026'dan beri Expo hesabıyla giriş istiyor).
2. Yukarıdaki "Yerel Android geliştirme" adımlarıyla API'yi ve `.env` adresini hazırlayın; telefon ve bilgisayar aynı Wi‑Fi'da olmalı.
3. `pnpm --filter @personalhub/mobile start` → terminaldeki QR kodu Expo Go ile tarayın.
4. Kontrol listesi: alt sekmeler (Bugün · Plan · + · Günlük · Alanlar), + ile plan ekleme, planı tamamlama, Alanlar → her alan ekranında kayıt girme ve **Android geri tuşu**, sistem yazı boyutunu en büyüğe alıp kırpılma olmadığını görme, TalkBack ile + düğmesine ulaşma.

Uygulama Expo SDK 58 kullanır; SDK 58 Expo Go ile QR kod üzerinden açılabilir. Google ile giriş özelliği `@react-native-google-signin/google-signin` yerel modülünü kullandığından Expo Go içinde test edilemez; bu özellik için development build gerekir (#53). Development build'in ön koşulları EAS proje bağlantısı (#54) ve `expo-dev-client` paketidir.

## Uygulama yapısı

- `app/`: yalnızca Expo Router rotaları; her dosya `src/features/*` altındaki ekranı dışa aktarır.
  - `(tabs)/`: **Bugün** (`index`), **Plan**, **Günlük** (`activity`), **Alanlar** (`areas`); ortadaki **+** `Yaptım | Planla` panelini açar.
  - Alan ekranları (`exams`, `library`, `sports`, `language`, `islam`, `budget`) ve `profile`: geri düğmeli yığın sayfaları.
- `src/features/<alan>/`: ekran + `api.ts` (TanStack Query sorgu/mutasyonları). Kayıttan sonra alanın verisi, Bugün özeti ve Günlük otomatik tazelenir.
- `src/features/plan/`: günlük plan deposu ve eşitleme kuyruğu (cihazda), plan formu, hafta şeridi.
- `src/components/ui/`: ortak bileşenler (ScreenHeader, Card, Button, Chip/SegmentedControl, NumberStepper, CompactCounter, Sheet, StatTile, QueryState …).
- `src/api/client.ts`: mobil API istemcisi; oturum `src/auth/` (misafir başlığı yalnızca geliştirme API'sinde çalışır).
- Tasarım token'ları `@personalhub/ui-tokens/native`; saf hesaplar `@personalhub/shared` (`day-plan`, `habit-consistency`).

**Alan ekranı deseni:** geri + başlık → 2–3 özet sayaç → bölüm seçici (Kaydet/Çalış/Oku · Geçmiş · İstatistik) → klavyesiz form (adımlayıcı, hazır değer çipleri) → sonuç mesajı.
