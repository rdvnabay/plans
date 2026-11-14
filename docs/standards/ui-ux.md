# UI/UX standardı

_`apps/mobile` · Dayanak: Material 3 ve Android tasarım yönergeleri, WCAG 2.2, NN/g bulguları ve rakip analizi ([../product/research.md](../product/research.md) §3). Token'lar: `packages/ui-tokens/src/native.ts`._

Bu kurallar PR incelemesinde denetlenir; istisna PR açıklamasında gerekçelendirilir. Ürün modeli "plan + kayıt"tır: plan yapılacak işi, kayıt yapılanı tutar ve ikisi Gün akışında birleşir ([../product/day-flow.md](../product/day-flow.md)).

## 1. Tasarım ilkeleri

1. **Sakin ve odaklı:** Bir ekranda tek birincil eylem. Bugün ekranı "ne yapmalıyım?" sorusunu 3 saniyede yanıtlar.
2. **Hız:** Yakalama ≤10 sn, tamamlama 1 dokunuş, ritüeller ≤2 dk.
3. **Nazik:** Ceza, utandırma, korku tabanlı dil yok. Kaçırılan gün "yeniden başla" fırsatıdır.
4. **Kullanıcı kontrolde:** Otomatik öneriler onaysız planı değiştirmez; her yıkıcı eylem geri alınabilir.
5. **Android'e özgü:** Geri tuşu/hareketi, edge-to-edge, sistem teması, widget, paylaşım menüsü.

## 2. Bilgi mimarisi ve navigasyon

- Alt gezinme: **Bugün · Plan · (+) · Alanlar** — ikon + her zaman görünen etiket (12sp).
  - **Bugün:** "Şimdi ne yapmalıyım?" — odak kartı (süren veya sıradaki plan, tek dokunuşla tamamla), günün 3 sayacı, Gün akışı (plan + kayıtlar). Gün akışı başlığının sağındaki ikonlu görünüm seçici **Akış** (saat sırası) ile **Alanlara göre** (kayıtlar alan alan, spor branşa göre) arasında geçiş yapar.
  - **Plan:** haftalık gün şeridi, seçili günün planları ve aralarındaki boş zamanlar ("Ekle" ile doğrudan doldurulur), gün aralığı (uyanış–yatış).
  - **(+) Ekle:** her sekmeden erişilen alt panel; üstte **Yaptım | Planla** segmenti (son kullanılan seçili gelir, ilk açılışta *Yaptım*). *Yaptım*: "Son kayıtlar" çipleri (tek dokunuşla aynı alanın formu dolu açılır) ve alan ızgarası (Sınav · Kitap · Spor · Dil · Genel) → alanın kısa formu; *Genel* bugüne tamamlanmış plan olarak eklenir. *Planla*: bugüne plan ekler (aşağıdaki akış). Kayıt sonrası panel kapanır, kısa bildirim gösterilir.
  - **Plan ekleme akışı:** *Ne planlıyorsun?* (Genel · Kitap okuma · Sınav çalışması · Spor · Dil) → alandaki kayıtlı öğe (kitap, ders, branş, dil) → *Ne zaman, ne kadar?* iki **özellik hapı**: **Saat** ("09:00–09:45" / "Gün içinde") ve **Hedef** ("20 sayfa" / "Hedef ekle"; yalnız kitap, sınav, dil). Hap değeri özetler; dokununca tek satırlık düzenleyici açılır (Başlangıç ± ve Süre ± yan yana; hedefte ± ve hazır değerler). Varsayılan: miktarı olan türlerde hedef + gün içinde, diğerlerinde saat. Ayrı özet satırı yoktur. Saatsiz planlar Bugün ve Plan'da **"Gün içinde"** grubunda görünür. Arayüzde "blok" yerine her yerde **"plan"** denir.
  - **Alanlar:** açık modüller iki sütunlu kartlar halinde; alan ekranları geri düğmeli yığın sayfalarıdır.
  - **Profil ve ayarlar:** Bugün ekranının sağ üstündeki profil düğmesinden (sekme değil; seyrek kullanılır).
- Hedefler ve alışkanlıklar eklendiğinde Alanlar sekmesi korunur, hedefler Bugün'e bağlanır; sekme sayısı 5'i geçmez. Deneme sekmeleri ürün build'lerinde görünmez.
- Düzenleme ve hızlı formlar **bottom sheet** ile (başparmak bölgesi); tam ekran yalnızca çok adımlı akışlarda (hedef sihirbazı, haftalık gözden geçirme).
- Derinlik ≤3 seviye. Her ekran derin bağlantıyla açılabilir (`personalhub://today`, bildirim/widget için).

## 3. Yerleşim ve tek elle kullanım

- 4dp ızgara; ekran yan boşluğu `spacing.md` (16). Kartlar arası `spacing.sm`–`md`.
- Birincil eylemler alt yarıda; üst çubukta yalnızca seyrek eylemler (filtre, menü).
- Satır eylemleri görünür düğmeyle veya ayrıntı paneliyle yapılır; hareketle yapılan her eylemin dokunmayla erişilebilir bir karşılığı olur.
- Edge-to-edge: içerik sistem çubuklarının altına taşar, `SafeAreaView`/inset'ler zorunlu.

## 4. Renk ve tema

- Renkler yalnız aktif temadan okunur: `themedStyles` fabrikası içinde `mobileTheme.colors` (kaynak `nativeThemes[tema][mod]`). Bileşende ham hex, ham `rgb(...)`/`rgba(...)` ve ad-hoc şeffaflık birleştirmesi (`${color}18`) yasaktır; yumuşak zeminler (`primarySoft`, `accentSoft`, `successSoft`, `warningSoft`, `infoSoft`, `dangerSoft`, `onPrimaryOverlay`) ve kart üzeri vurgu metni (`accentText`) kullanılır. `nativeColors`'a doğrudan erişim yasaktır.
- Sistem / Açık / Koyu seçimi; varsayılan tema **Kobalt** (`cobalt`), varsayılan mod **Sistem** (`system`). Her temanın açık ve koyu sürümü bulunur.
- Kontrast: metin ≥ 4.5:1, büyük metin (≥18sp kalın / ≥24sp) ve UI bileşen sınırları ≥ 3:1. Yeni metin/yüzey çiftinin oranı hesaplanır ve PR’da belirtilir; mevcut `apps/mobile/src/__tests__/tokens-contrast.test.ts` korunur ancak testler yerelde veya otomatik iş akışlarında çalıştırılmaz.
- Renk tek başına anlam taşımaz (tamamlandı = ikon + üstü çizili; hata = ikon + metin).
- Koyu temada saf siyah yok (yüzeyler koyu grafit/arduvaz katmanlarla ayrılır); doygun renkler açılmış tonlarla, `primaryDeep` iki modda da yüzey/arka plan kontrastını koruyacak şekilde tanımlanır.
- Modül ve ders renkleri her temanın açık ve koyu sürümü için ayrı ton setiyle tanımlanır.

## 5. Tipografi

- Yazı tipi: paketli **Plus Jakarta Sans** (`nativeFontFamilies`: Regular 400, Medium 500, SemiBold 600, Bold 700, ExtraBold 800); sistem fontuna düşülmez.
- Sabit 11 rollü ölçek (`nativeTypography`): `timer` (40/46), `display` (32/38), `title` (24/30), `titleSm` (20/26), `heading` (18/24), `subheading` (16/22), `body` (15/22), `bodyStrong` (15/22), `label` (13/18), `caption` (12/16), `captionStrong` (12/16).
- Bileşen stillerinde ham `fontSize`, `fontWeight` veya `fontFamily` yazılmaz; yalnız `...mobileTheme.type.<rol>` kullanılır ve rol yayıldıktan sonra boyut/kalınlık ezilmez.
- **12sp altı metin yasak** (en küçük okunabilir boyut `caption` / `captionStrong` = 12sp).
- `allowFontScaling` kapatılmaz. Her ekran Android'de 200% font ölçeğinde denenir; sabit yükseklikli kapsayıcı yerine `minHeight`.
- Sayılar (süre, sayaç, yüzde, net, tutar) için tabular rakamlar (`fontVariant: ["tabular-nums"]`).

## 6. Dokunma ve geri bildirim

- Her etkileşimli öğe ≥ **48×48dp** dokunma alanı (`touchTarget.min`); görsel olarak küçükse `hitSlop` ile. Hedefler arası ≥8dp.
- Basılma durumu (`pressed`) görünür; devre dışı öğeler nedenini açıklar.
- Haptik: plan tamamlama = kısa tik; seans bitişi = belirgin desen. Ayarlardan kapatılabilir; başka yerde kullanılmaz.
- Hareket: `motion.fast/standard/emphasized`; sistem "animasyonları kaldır" açıksa animasyonlar kapanır (`useReducedMotion`).

## 7. Erişilebilirlik (asgari)

- `accessibilityRole` + anlamlı `accessibilityLabel` (ikon-only düğmelerde zorunlu), durumlar için `accessibilityState` (seçili, işaretli, devre dışı).
- Odak sırası görsel sırayla aynı; modal/bottom sheet açılınca odak içine taşınır, kapanınca geri döner.
- Dinamik içerik değişimleri (zamanlayıcı bitti, kayıt eklendi) `AccessibilityInfo.announceForAccessibility` ile duyurulur.
- Zaman seçimi için native seçici; serbest metinle "SS:DD" girişi kullanılmaz.
- Kontrol listesi: TalkBack ile akış, Accessibility Scanner, 200% font, koyu tema, yatay değil dikey yönlendirme.

## 8. İçerik ve dil

- Türkçe, samimi ama kısa; ikinci tekil şahıs ("Gününü planla").
- Hata mesajı = ne oldu + ne yapabilirsin ("Sunucuya ulaşılamadı. Bağlantını kontrol edip yeniden dene.").
- Boş durum = durum + tek CTA ("Bugün için plan yok. **Günü planla**"). İlk kullanım ve "her şey bitti" boşlukları ayrı mesajlar.
- Ret düğmeleri nötr ("Şimdi değil"); confirmshaming yok.
- Tarih/saat `tr-TR` biçiminde; göreli ifadeler ("yarın 09:00").

## 9. Hızlı giriş

- (+) paneli **Yaptım | Planla** ile açılır; son kullanılan mod hatırlanır.
- Yakalama 10 saniyenin altındadır: klavyesiz formlar (adımlayıcı, hazır değer çipleri) ve "Son kayıtlar" çipleriyle tek dokunuşla tekrar.
- Serbest metinden doğal dil ayrıştırma ve ayrı bir Inbox yoktur ([ADR 0006](../adr/0006-decision-consolidation.md)).

## 10. Bildirimler ve izinler

- İzin hiçbir zaman ilk açılışta istenmez; kullanıcı ilk hatırlatmayı kurarken priming ekranı (fayda + örnek) → sistem izni.
- Kanallar: `reminders` (kullanıcının kurduğu, yüksek), `habits` (dürtme, varsayılan), `digest` (özet, düşük; özet bildirimiyle eklenir). Kanal ID'leri sabittir, sonradan değiştirilmez.
- Günlük proaktif bildirim bütçesi ≤3; sessiz saatler (yatış–uyanış) varsayılan açık; yanıtsız dürtmeler seyrekleşir.
- Bildirim metni eyleme döner: "Matematik planın 5 dk sonra başlıyor · Başlat / Ertele".

## 11. Durum ekranları (her veri ekranında zorunlu)

| Durum | Davranış |
|---|---|
| Yükleniyor | İlk yüklemede iskelet (skeleton); 300 ms'den kısa yüklemelerde gösterme |
| Boş | Durum + tek CTA (bkz. §8) |
| Hata | `QueryState` hata hali + "Yeniden dene"; ayrıntı Sentry'de |
| Çevrimdışı | Üstte ince bant "Çevrimdışısın — değişiklikler bağlantı gelince eşitlenecek"; eylemler çalışmaya devam eder |
| Senkron çakışması | Plan bazında sessiz üç yollu birleştirme; kullanıcı yalnız veri kaybı riskinde bilgilendirilir |
| Eşitlenemeyen değişiklik | Sunucu kalıcı olarak reddederse değişiklik cihazda kalır, gün sunucudan çekilerek ezilmez. Plan ekranındaki bildirim "Yeniden gönder" ve onaylı "Sunucudakini kullan" sunar; doğrulama hatasında sunucunun gerekçesi gösterilir |

## 12. Oyunlaştırma ve motivasyon

- Liderlik tablosu, can/puan kaybı yok. Kendinle kıyas (geçen hafta vs bu hafta).
- Kilometre taşları bilgilendirici ("100. çalışma saati"); kapatılabilir.
- Birincil metrik tutarlılık %, ikincil seri; seri kırılınca "en iyi serin 23 gün, toplam 87 tamamlama" gibi kalıcı başarılar gösterilir.

## 13. Tasarım teslim formatı

- Her yeni ekran için PR'da: açık + koyu tema ekran görüntüsü, 200% font ekran görüntüsü, boş/hata durumu.
- M ve L boyutlu yeni akışlarda önce `ux-designer` ajanıyla kısa bir tasarım notu yazılır ve onaylanır: akış, ekran durumları, Türkçe metinler, erişilebilirlik ve kabul kriterleri. Not `docs/product/` altına konur (örnek: [day-flow.md](../product/day-flow.md)).
- Figma kullanılırsa bileşen adları kod primitive'leriyle aynıdır (`Card`, `Button`, `Chip`, `Sheet` …); token adları `ui-tokens/native` ile birebir.
