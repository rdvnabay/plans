# 05 — Sprint Planı: MVP → Kapalı Beta

> Bu plan `expo-roadmap.md`'deki modül-port planının yerini alır. Ürün çerçevesi: **"İvme: kendin için planla, farklı alanlardaki ilerlemeni takip et"**. Kişisel gelişim alanları ortak bir genel bakışta buluşur; beta ilk olarak planlama, hedef ve çalışma akışını derinleştirir.
> Sprint süresi 2 hafta (Pzt–Cum ×2). Başlangıç: **19 Ekim 2026**. Tarihler hedeftir; kapsam sabit, tarih esnek değil — sığmayan hikâye bir sonraki sprinte taşınır.

## Ürün vizyonu ve beta hedefi

**Kim için:** Sınava hazırlanan veya kişisel hedeflerine düzenli çalışmak isteyen, Android kullanan bireyler.
**Değer önerisi:** Tek bir "Bugün" ekranında görevler, zaman blokları, alışkanlıklar ve odak seansları; sabah 2 dk planlama, akşam 2 dk kapanış; seri baskısı yerine tutarlılık.
**Beta hipotezleri:**
1. Hızlı ekleme + zaman bloğu, kullanıcıların ≥%60'ının haftada ≥4 gün plan yapmasını sağlar.
2. Gün kapanışı ritüeli, ertesi gün planlama oranını artırır.
3. Tutarlılık skoru + "iki kez kaçırma" kuralı, seri kırılmasından sonra bırakmayı azaltır.

## Ürün kuralları (araştırmadan; tüm sprintlerde geçerli)

1. Tutarlılık oranı > seri; seri dondurma ve "never miss twice". Utandırıcı dil yok.
2. Görev/alışkanlıkta isteğe bağlı "ne zaman / nerede / en küçük versiyon" alanları.
3. Hedef → haftalık ara hedef → günlük görev zinciri; her hedefin görünür ilerlemesi.
4. Tahmini vs gerçek süre; kişisel sapma çarpanı; planlanabilir süre = boş süre × 0.8.
5. Sabah planlama ≤2 dk, akşam kapanış ≤2 dk, haftalık gözden geçirme ≤10 dk; atlamak cezasız.
6. Liderlik tablosu, ceza mekaniği, upsell yok; oyunlaştırma kapatılabilir.
7. Bildirimler: bağlam içinde izin, günde ≤3 proaktif, sessiz saatler varsayılan açık.

## Definition of Ready (hikâye sprinte alınmadan önce)

- Kullanıcı hikâyesi + kabul kriterleri (Given/When/Then) yazılı, tahmin (S/M/L) verilmiş.
- Tasarım: ilgili ekranın düşük-orta sadakatli taslağı veya mevcut primitive'lerle tarif; boş/yükleniyor/hata durumları tanımlı.
- API bağımlılığı biliniyor (mevcut uç nokta veya backend görevi aynı sprintte).

## Definition of Done (her hikâye)

- [ ] Kabul kriterleri karşılandı; ürün sahibi demo'da onayladı.
- [ ] `pnpm --filter @personalhub/mobile lint`, `type-check`, `test` yeşil; CI yeşil.
- [ ] Yeni saf mantık için birim testi (`packages/shared` → Vitest), yeni bileşen/hook için RNTL testi; kritik akışa dokunduysa Maestro akışı güncel.
- [ ] Erişilebilirlik: etkileşimli öğeler ≥48dp ve `accessibilityRole/Label`; metin kontrastı AA; 200% font ölçeğinde kırpılma yok; TalkBack ile akış tamamlanabiliyor.
- [ ] Açık ve koyu temada kontrol edildi; yalnızca `ui-tokens/native` token'ları kullanıldı.
- [ ] Yükleniyor / boş / hata / çevrimdışı durumları var; hata mesajları Türkçe ve eyleme yönlendirici.
- [ ] Gerçek Android cihazda (en az 1 orta segment cihaz) denendi.
- [ ] Gerekirse doküman (`docs/mobile`) ve `CHANGELOG` notu güncellendi; PR şablonu dolduruldu, en az 1 inceleme.

## Sprint özeti

| # | Tarih | Tema | Çıktı |
|---|---|---|---|
| 0 | 12–16 Eki (tamam) | Keşif, araştırma, altyapı | Bu dokümanlar, ESLint/Jest/EAS/CI, `ui-tokens/native` |
| 1 | 19 Eki – 30 Eki | Temel: SDK 58, oturum, veri katmanı, tema | Gerçek hesapla giriş; dev build; Sentry |
| 2 | 2 – 13 Kas | **Bugün** + Inbox + Hızlı ekle | Yeni navigasyon; TR doğal dil hızlı ekleme |
| 3 | 16 – 27 Kas | Zaman blokları + çevrimdışı-öncelik | SQLite + outbox senkronu; zaman çizelgesi |
| 4 | 30 Kas – 11 Ara | Hedefler + Alışkanlıklar + Hatırlatmalar | Hedef zinciri, tutarlılık skoru, bildirimler |
| 5 | 14 – 25 Ara | Odak + Çalışma + Ritüeller | Odak zamanlayıcısı, sınav entegrasyonu, gün kapanışı, haftalık gözden geçirme |
| 6 | 28 Ara – 8 Oca | Sağlamlaştırma + beta hazırlığı | Onboarding, a11y/perf denetimi, widget (stretch), Play closed test kurulumu → **RC** |
| 7 | 11 – 22 Oca | **Kapalı beta penceresi (14+ gün)** | 12–30 tester, haftalık OTA düzeltmeleri |
| 8 | 25 Oca – 5 Şub | Beta değerlendirme + iterasyon | Bulgular raporu, karar: genişlet / production / pivot |

---

## Sprint 1 — Temel (19–30 Eki)

**Hedef:** Uygulama gerçek bir hesapla, development build üzerinde, test/beta API'sine güvenle bağlanır; hatalar Sentry'ye düşer.

| ID | Hikâye | Kabul kriterleri |
|---|---|---|
| S1-1 | Geliştirici olarak SDK 58'e yükseltilmiş, development build ile çalışan bir proje istiyorum. | `expo-doctor` temiz; `eas build -p android --profile development` APK'sı cihazda açılır; Expo Go bağımlılığı yok. |
| S1-2 | Kullanıcı olarak e-posta ve parolamla giriş yapmak istiyorum. | Doğru bilgilerle giriş → Bugün ekranı; hatalı → alan altında Türkçe hata; 5 hatalı denemede rate-limit mesajı; parola göster/gizle; klavye "ileri/gönder" akışı. |
| S1-3 | Kullanıcı olarak uygulamayı kapatıp açtığımda oturumumun sürmesini istiyorum. | Access token süresi dolunca refresh otomatik; refresh başarısızsa giriş ekranına yönlendirme + bilgi mesajı; token yalnız SecureStore'da. |
| S1-4 | Geliştirici olarak tek bir platform bağımsız API çekirdeği istiyorum. | `packages/api-client` çekirdek + `tokenStore`/`baseUrl` adaptörleri; web davranışı değişmez (web type-check + manuel duman testi); mobil `client.ts` uç nokta tekrarları kaldırılır. |
| S1-5 | Geliştirici olarak veri çekmenin TanStack Query ile yapılmasını istiyorum. | QueryClient + AsyncStorage persister; Genel ekranı Query'ye taşındı; çevrimdışıyken önbellekten gösterim + "çevrimdışı" bandı. *(2026-10-16: tüm ekranlar Query'ye taşındı; AsyncStorage persister ve çevrimdışı bandı açık.)* |
| S1-6 | Kullanıcı olarak koyu tema ve sistem temasını takip etme istiyorum. | `theme.ts` → `ui-tokens/native`; Profil'de Sistem/Açık/Koyu; tüm metin çiftleri AA (token testi). |
| S1-7 | Geliştirici olarak çökmeleri ve hataları görmek istiyorum. | Sentry kurulu, source map yükleniyor, test hatası panelde; kişisel veri maskeleniyor. |

**Teknik görevler:** `eas init` + proje ID; `app.json` → `app.config.ts` (profil bazlı API adresi, `runtimeVersion: fingerprint`); `userInterfaceStyle: "automatic"`; `expo-secure-store`, `expo-dev-client`; CI'da EAS build iş akışının denenmesi.
**Çıkış kriteri:** Fiziksel Android cihazda giriş → Genel ekranı → çıkış akışı; CI yeşil.

## Sprint 2 — Bugün, Inbox, Hızlı ekle (2–13 Kas)

**Hedef:** Kullanıcı 10 saniyede görev yakalayıp bugünün listesine koyabilir.

| ID | Hikâye | Kabul kriterleri |
|---|---|---|
| S2-1 ✅ | Kullanıcı olarak alt gezinmede **Bugün / Plan / (+) / İlerleme / Alanlar** görmek istiyorum. | 5 sekme, ikon + etiket (≥12sp); modüller "Alanlar" altında, geri düğmeli yığın sayfaları; profil sağ üstte. *(Önden tamamlandı, 2026-10-16.)* |
| S2-2 | Kullanıcı olarak her ekrandan tek dokunuşla görev eklemek istiyorum. | Bugün'de FAB → bottom sheet, klavye otomatik açık; Enter = kaydet ve yeni satır (seri giriş); kaydedilen görev anında listede. |
| S2-3 | Kullanıcı olarak "yarın 9'da matematik 45dk #sınav" yazınca tarih/süre/etiketin anlaşılmasını istiyorum. | `packages/shared` TR ayrıştırıcı (bugün, yarın, gün adları, sabah/öğle/akşam, SS:DD, "45dk/1sa", #etiket, !öncelik); tanınan parçalar chip olarak görünür ve dokununca kaldırılır; ≥30 birim test. |
| S2-4 | Kullanıcı olarak Inbox'taki görevleri "Bugün / Yarın / Sonra / Sil" ile ayıklamak istiyorum. | Satırda kaydırma (sağ: tamamla, sol: ertele) + uzun basma menüsü (TalkBack alternatifi); geri al (snackbar, 5 sn). |
| S2-5 | Kullanıcı olarak bugünü Sabah/Öğleden sonra/Akşam bölümleriyle görmek istiyorum. | Saatsiz görevler bölüme atanabilir; tamamlananlar daraltılabilir; boş durum: "Günü planla" CTA. |
| S2-6 | Kullanıcı olarak görevi tamamladığımda net bir geri bildirim almak istiyorum. | İkon + üstü çizili (renk tek başına değil); kısa haptik (ayarlardan kapatılabilir). |

**Backend:** `Tasks` varlığı + CRUD (`/api/v1/tasks`), alanlar: `title, notes, dueDate, timeOfDay, estimateMinutes, tags, priority, status, completedAt, updatedAt, deletedAt, clientId`.
**Çıkış:** Maestro akışı "hızlı ekle → bugün → tamamla" yeşil.

## Sprint 3 — Zaman blokları + çevrimdışı-öncelik (16–27 Kas)

**Hedef:** Plan, internet olmadan da oluşturulup düzenlenebilir; bağlantı gelince veri kaybı olmadan senkronlanır.

| ID | Hikâye | Kabul kriterleri |
|---|---|---|
| S3-1 | Kullanıcı olarak günümü süreye göre boyutlanan bloklar halinde görmek istiyorum. | Dikey zaman çizelgesi (uyanış–yatış); blok yüksekliği ∝ süre; şimdiki zaman çizgisi; 200% fontta özet moda geçer. |
| S3-2 | Kullanıcı olarak görevi bir zaman aralığına yerleştirmek istiyorum. | Görev → "Zamanla" → native saat seçici veya sürükle-bırak; çakışma uyarısı; blok süresi = tahmini süre. |
| S3-3 | Kullanıcı olarak gerçekçi olmayan bir plan yaptığımda uyarılmak istiyorum. | Planlanan toplam > boş süre × 0.8 ise nazik uyarı + "bazılarını yarına taşı" önerisi. |
| S3-4 | Kullanıcı olarak çevrimdışıyken de ekleme/düzenleme yapabilmek istiyorum. | Uçak modunda CRUD çalışır; çevrimiçi olunca outbox boşalır; aynı istek iki kez gönderilse de tek kayıt (idempotency). Senkron durumu Profil'de görünür. |
| S3-5 | Kullanıcı olarak blok bittiğinde hızlı karar vermek istiyorum. | Blok sonu kartı: Tamamlandı / +15 dk / Yarına taşı. |

**Teknik:** expo-sqlite + Drizzle şema/migration, outbox servisi, `sync_state` cursor; mevcut AsyncStorage timeline verisinin tek seferlik göçü; backend delta uç noktaları (`?since=`) ve `Idempotency-Key`.
**Çıkış:** Senkron birim/entegrasyon testleri (çakışma, tekrar deneme, kısmi hata) yeşil; uçak modu Maestro akışı.

## Sprint 4 — Hedefler, alışkanlıklar, hatırlatmalar (30 Kas–11 Ara)

**Hedef:** Uzun vadeli hedef günlük eyleme bağlanır; alışkanlıklar cezasız ve gerçekçi takip edilir.

| ID | Hikâye | Kabul kriterleri |
|---|---|---|
| S4-1 | Kullanıcı olarak ölçülebilir bir hedef oluşturmak istiyorum. | Sihirbaz: ne (metrik + başlangıç → hedef değer), ne zamana kadar, neden (opsiyonel); mevcut `/api/v1/goals` ile; hedef kartında ilerleme yüzdesi ve grafik. |
| S4-2 | Kullanıcı olarak hedefimi haftalık ara hedeflere ve görevlere bağlamak istiyorum. | Hedef detayında "bu hafta" ara hedefi; görev oluştururken hedef seçimi; tamamlanan görev hedef ilerlemesine yansır. |
| S4-3 | Kullanıcı olarak esnek sıklıkta alışkanlık tanımlamak istiyorum. | Her gün / haftanın günleri / haftada X kez; ipucu ("kahvaltıdan sonra") ve en küçük versiyon alanları; 3 hazır şablon. |
| S4-4 | Kullanıcı olarak bir gün kaçırdığımda her şeyin sıfırlanmamasını istiyorum. | Tutarlılık % (30 gün) + güç skoru birincil; 1 kaçırma seriyi bozmaz, 2. ardışık kaçırma bozar; haftalık dinlenme günü ve tatil modu; 24 saat içinde geriye dönük işaretleme. Mantık `packages/shared/habit-consistency.ts` (S0'da başlatıldı). |
| S4-5 | Kullanıcı olarak belirli saatte hatırlatma almak istiyorum. | İzin ilk hatırlatma kurulurken priming ekranıyla istenir; kanallar ayrı kapatılabilir; exact alarm izni yoksa "birkaç dk sapabilir" bilgisi; cihaz yeniden başlayınca hatırlatmalar korunur. |
| S4-6 | Kullanıcı olarak bildirimlerle bunaltılmamak istiyorum. | Günde ≤3 proaktif bildirim; sessiz saatler; 3 gün yanıtlanmayan dürtme seyrekleşir; "serin ölüyor" tipi metin yok (içerik incelemesi). |

## Sprint 5 — Odak, çalışma, ritüeller (14–25 Ara)

**Hedef:** Planlanan blok odak seansına, seans çalışma istatistiğine, gün kapanışı yarının planına dönüşür.

| ID | Hikâye | Kabul kriterleri |
|---|---|---|
| S5-1 | Kullanıcı olarak bir bloktan odak seansı başlatmak istiyorum. | 25/5, 50/10, Flowtime, serbest; ekran kilitliyken bile süre doğru (bitiş zamanı tabanlı); bitişte bildirim; duraklat/devam (ceza yok). |
| S5-2 | Öğrenci olarak odak seansımın ilgili derse/konuya kaydedilmesini istiyorum. | Seans sonunda ders/konu + (opsiyonel) doğru/yanlış/boş → mevcut `/api/v1/sessions`; sınav istatistikleri güncellenir. |
| S5-3 | Kullanıcı olarak akşam günümü 2 dakikada kapatmak istiyorum. | Kapanış akışı: tamamlananlar özeti → kalanlar için Yarın/Sonra/Sil → 1 satır not + ruh hali → "yarını şimdi planla?"; atlanabilir. |
| S5-4 | Kullanıcı olarak haftalık gözden geçirme yapmak istiyorum. | Pazar akşamı (ayarlanabilir) kart; 5 adım (Inbox sıfırla, geçen hafta, gelecek hafta, hedefler, sonra listesi); ≤10 dk. |
| S5-5 | Kullanıcı olarak tahminlerimin ne kadar tuttuğunu görmek istiyorum. | İstatistikte tahmini vs gerçek; kişisel sapma çarpanı; ders başına haftalık çalışma saati. |

**Teknik:** Anonim olay seti + rıza ekranı; Maestro "odak → kayıt → istatistik" akışı.

## Sprint 6 — Sağlamlaştırma ve beta hazırlığı (28 Ara–8 Oca)

**Hedef:** Release Candidate (RC) internal halkada bir hafta sorunsuz çalışır; Play closed test hazır.

| ID | Hikâye / iş | Kabul kriterleri |
|---|---|---|
| S6-1 | Yeni kullanıcı olarak 1 dakikada başlamak istiyorum. | ≤3 adımlı onboarding (amaç, uyanış/yatış saati, ilk hedef opsiyonel); "Atla" her adımda; bağlamsal ilk-kullanım ipuçları. |
| S6-2 | Beta kullanıcısı olarak geri bildirimi kolayca göndermek istiyorum. | Profil → "Geri bildirim gönder" (ekran görüntüsü + açıklama → Sentry); haftalık anket kartı. |
| S6-3 | Beta kullanıcısı olarak beta süresi ve verilerim hakkında bilgilendirilmek istiyorum. | `app-config` → `betaEndsAt` kartı, `minSupportedVersion` güncelleme ekranı; veri dışa aktarma + hesap silme mobilde. |
| S6-4 | Erişilebilirlik ve performans denetimi | TalkBack ile 5 kritik akış; Accessibility Scanner temiz; soğuk açılış < 2.5 sn (orta segment cihaz); liste kaydırmada kare düşmesi yok (FlashList). |
| S6-5 | (Stretch) Ana ekran widget'ı | "Sıradaki blok + tamamla" 4×2 ve "Bugünkü alışkanlıklar" 2×2 (`expo-widgets`). |
| S6-6 | Dağıtım | Play Console uygulama kaydı, Data Safety, gizlilik politikası, Google Group, closed test; `eas submit` ile ilk yükleme. |

**Çıkış (beta kapısı):** crash-free ≥ %99.5 (internal), P0/P1 hata yok, tüm Maestro akışları yeşil, beta kontrol listesi ([04 §6](04-kapali-test-dagitimi.md)) tamam.

## Sprint 7 — Kapalı beta penceresi (11–22 Oca + devam)

- 12–30 tester, en az 14 gün kesintisiz. Gün 0: davet + kurulum rehberi; Gün 3: ilk kontrol; Gün 7 ve 14: anket.
- Günlük hata triyajı (P0 aynı gün OTA, P1 48 saat). Haftalık OTA (`production` kanalı), native düzeltme gerekiyorsa yeni build.
- Metrik paneli: D1/D7, ritüel tamamlama oranı, crash-free, geri bildirim sayısı.

## Sprint 8 — Değerlendirme (25 Oca–5 Şub)

- Hipotezlerin değerlendirmesi, kullanıcı görüşmeleri (3–5), bulgu raporu `docs/mobile/beta-raporu.md`.
- Karar toplantısı: kapalı betayı genişlet / production'a hazırlan / kapsamı değiştir. Sonraki yol haritası.

## Riskler

| Risk | Etki | Önlem |
|---|---|---|
| SDK 58 yükseltmesinde kütüphane uyumsuzluğu | S1 gecikmesi | Yükseltme ilk gün, ayrı PR; sorun olursa S1'i SDK 57 ile sürdür (Expo Go yerine dev build zaten). |
| Senkron hataları veri kaybına yol açar | Güven kaybı | Outbox + idempotency testleri, beta öncesi uçak modu senaryoları, sunucu tarafında soft delete. |
| Exact alarm kısıtları hatırlatmaları geciktirir | Güven kaybı | İzin akışı + kullanıcıya şeffaf bilgi; best-effort fallback. |
| Tek geliştirici kapasitesi | Kapsam taşması | Stretch hikâyeler (widget) ilk düşen; her sprint demo edilebilir dilim. |
| Play incelemesi/hesap doğrulaması gecikir | Beta kayması | Hesabı S1'de aç; Firebase App Distribution yedek kanal. |

## Ritüeller

- Sprint planlama (Pzt, 1 sa) · günlük kısa durum notu (async, issue/PR yorumu olarak) · sprint demo + retro (Cuma, 1 sa) · backlog düzenleme (sprint ortası).
- Sprint sonunda bu dokümanda ilgili sprintin altına "Sonuç" bölümü eklenir (ne bitti, ne taşındı, öğrenilenler).
