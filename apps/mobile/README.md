# İvme

PersonalHub'ın Expo tabanlı Android/iOS istemcisidir. İvme; planlama, hedefler ve farklı kişisel gelişim alanlarının takibini tek yerde birleştirir. Yukarı doğru kısalan üç hareket izi küçük kazanımları, noktalı “İ”den türetilen odak noktası da uzun vadeli amacı temsil eder. Sıcak mercan ve kayısı tonları kömür grisi ile buluşarak sade, enerjik bir kimlik oluşturur. PersonalHub API'sine bağlanır.

## Yerel Android geliştirme

1. `apps/mobile/.env.example` dosyasını `apps/mobile/.env` olarak kopyalayın.
2. `EXPO_PUBLIC_API_BASE_URL` değerine bilgisayarın yerel ağ IP adresini ve API portunu girin. Örnek: `http://192.168.1.25:5000`. Telefonda `localhost` kullanmayın.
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

## Uygulama yapısı

- `app/`: Expo Router ekran ve sekmeleri
- `src/components/`: Native paylaşılan bileşenler
- `src/theme.ts`: Native tasarım tokenları
- `src/api/client.ts`: mobil API başlangıç istemcisi; LAN üzerinden yapılandırılan adrese istek gönderir ve mevcut misafir oturumunu API başlığıyla kullanır.
- `packages/api-client`: ortak API DTO tipleri. Web istemcisinin tarayıcı depolamasına bağlı auth işlemleri mobil istemcide kullanılmaz; native hesap/token akışı Sprint 1'de açık iştir.

Genel Bakış ekranı API'nin `/api/v1/dashboard/summary` endpoint'inden çalışma özetini yükler. Sınav ekranı TYT/AYT/LGS/KPSS ders ve konularını görüntüler, çalışma kaydeder. Kitap rafı mevcut kitapları listeler, okuma tarihçesini gösterir ve okuma seansı kaydeder. Diğer modüller sprintler ilerledikçe tamamlanacaktır.
