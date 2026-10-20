# 08 — Gün Akışı: Plan ve Kayıt Birleşimi (tasarım planı)

> Durum: **Onaylandı.** Açık sorularda önerilen varsayılanlar seçildi (Ekstra, form açılır, 04:00, Günlük). F1–F4 uygulandı.
>
> Sonraki karar: Akış satırındaki "Ekstra" etiketi kaldırıldı; plansız kayıt etiketsiz görünür (özet şeridindeki sayı kalır). Kayda dokununca alan ekranı yerine kaydın ayrıntı paneli açılır (saat/süre düzeltme, Sil + Geri al, "… alanında gör" bağlantısı).
>
> F3 notları: + paneli `Yaptım | Planla` segmentiyle açılır (son mod cihazda hatırlanır). "Son kayıtlar" çipleri + üzerinden girilen kayıtlardan cihazda tutulur (en fazla 6; konu/kitap/branş/dil başına tek çip). Genel kayıt için sunucu uç noktası olmadığından *Genel* bugüne tamamlanmış plan olarak eklenir ve Gün akışında görünür. Bugün ekranındaki Hızlı kayıt şeridi F3 öncesinde kaldırılmıştı. `logicalDayKey` kayıtların sunucudaki gününü de etkilediği için F4 ile birlikte ele alındı.
>
> F4 notları: Ritüel alanları `DailyTimelineDays` tablosunda (`StartedAt`, `ClosedAt` UTC; `Mood` 1–5; `Note` ≤ 500; migration `AddDayRituals`) ve mobilde `DayPlanData.rituals` içinde tutulur; mevcut gün eşitlemesiyle (sürüm + 409 birleştirme) taşınır. İstekte `rituals` yoksa sunucu mevcut değerleri korur (eski istemciler bunları göndermez). Güne başla / Günü kapat Bugün ekranındaki kartla açılır; kapatma kartı planlanan yatıştan 1 sa önce öne çıkar, öncesinde "Günü kapat" bağlantısı vardır. Taşı/bırak yalnızca tekil planlar içindir (tekrarlayan örnekler kendi günlerinde gelir). `logicalDayKey` (04:00) Bugün, Günlük, + paneli ve kayıt formlarının varsayılan gününde kullanılır; formlar takvim gününden farklı bir günü öğlen saatiyle gönderir, böylece 01:30'daki kayıt sunucuda da önceki güne düşer. Ruh hali etiketleri yargılayıcı değildir (Zor · Yorgun · Normal · İyi · Harika). Bildirim (gün kapatma hatırlatması) F5'e kaldı.
>
> F2 notları: Bağ `StudySession.PlanBlockId` ve `SportSession.PlanBlockId` ile tutulur (migration `LinkActivityToPlanBlock`). Plan durumu kayıtlardan türetilir; kayıt silinince plan kendiliğinden yeniden açılır, ayrıca `completion` alanı gerekmedi. Sınav planı ders tutar, kayıt konu ister: "Tamamla" önce o dersin konu seçicisini açar. Kayıt formlarındaki eşleşme önerisi çipi (4.2-A madde 2) F3'e kaldı; o zamana kadar alan ekranından girilen kayıt istemci tahminiyle eşleşir.

## 1. Sorun (bugünkü durum)

Mobilde iki ayrı dünya var ve birbirini tanımıyorlar:

| | Plan | Aktivite (kayıt) |
|---|---|---|
| Kaynak | `planStore` → `DayPlanData` (cihaz önce, `planSync` ile sunucuya) | `StudySession` + spor kayıtları (sunucu, TanStack Query) |
| Nerede girilir | Ortadaki **+** (yalnızca "Plan ekle"), Plan sekmesi | Yalnızca alan ekranlarından (Sınav, Kitap, Spor, Dil…) |
| Nerede görünür | Bugün → "Bugünün planı" | Aktiviteler → "Kayıtlar" + ayrı "Tamamlanan planlar" listesi |
| Tamamlama | `toggleDone` yalnızca `done` bayrağını çevirir | Plandan habersiz kaydedilir |

Sonuçları:

- "40 soru Matematik" planını **Tamamladım** ile kapatınca sınav istatistiğine hiçbir veri gitmez.
- Matematikten 40 soru **kaydedince** plan açık kalır; kullanıcı aynı işi iki kez bildirir.
- Plansız yapılan iş (spontane kitap okuma) Bugün ekranında görünmez; gün "plan vs. gerçek" olarak okunamaz.
- **+** düğmesi yalnızca gelecek niyetini (plan) alır; "az önce yaptım" demenin hızlı yolu yok.
- `wake` / `sleep` yalnızca planlanan aralık; günün gerçek başlangıcı/kapanışı, ruh hali, gün sonu notu yok.

## 2. Temel ilke

> **Plan = niyet, Kayıt = gerçek. İkisi aynı zaman akışında yaşar; kayıt planı otomatik karşılar.**

- Kullanıcı hiçbir şeyi iki kez bildirmez.
- Plansız çalışma "hata" değil, **ekstra**dır — yargılayıcı dil yok (bkz. CLAUDE.md: utandırıcı metin yok).
- Kayıt girmek plan girmekten daha hızlı olmalı (≤ 3 dokunuş).

## 3. İlham alınan uygulamalar ve alınan desen

| Uygulama | Alınan desen | Bizdeki karşılığı |
|---|---|---|
| **Structured** | Tek dikey zaman çizelgesi, renkli/ikonlu bloklar, "şu an" çizgisi | Bugün ekranında birleşik *Gün akışı* |
| **Sunsama** *(öneri)* | Sabah "günü planla", akşam "shutdown" ritüeli; bitmeyen işi yarına taşı | **Güne başla** / **Günü kapat** akışları |
| **Routinery** | Adım adım rutin, sabah/akşam rutinleri | Tekrarlayan planlar sabah kartında tek dokunuşla başlatılır |
| **TickTick / Todoist** | Her yerden hızlı ekleme, son kullanılanlar | **+** iki modlu: *Yaptım* / *Planla*, son şablonlar |
| **Daylio** | Gün sonunda tek dokunuşla ruh hali + etiket | Günü kapat'ta 5'li ruh hali + kısa not |
| **Toggl Track / Tiimo** *(öneri)* | Başlat–durdur sayacı; plan blokları görsel ilerleme | (Faz 5) "Başlat" ile canlı oturum, durdurunca kayıt |
| **Apple Fitness halkaları** *(öneri)* | Hedefe doğru dolan halka | Hedefli planlarda kısmi ilerleme (12/20 sayfa) |

## 4. Hedef deneyim

### 4.1 Bugün = gün merkezi (Day-centric hub)

```
┌──────────────────────────────────────────┐
│ Cumartesi, 17 Ekim            (profil)   │
│ Günaydın                                 │
│ ┌──────────────────────────────────────┐ │
│ │ ☀ 07:20'de güne başladın · 3 plan    │ │  ← Güne başla kartı (sabah) / Odak kartı (gün içi)
│ └──────────────────────────────────────┘ │
│ Plan 2/4 · Ekstra 1 · Çalışma 2 sa 10 dk │  ← özet şeridi
│                                          │
│ GÜN AKIŞI                                │
│ 07:20 ☀ Uyanış                           │
│ 09:00 ● Matematik · 40/40 soru   ✓       │  ← plan + karşılayan kayıt (dolu)
│ 10:30 ◐ Kitap: Suç ve Ceza · 12/20 syf   │  ← kısmi ilerleme (yarım halka)
│ 11:45 ● Koşu · 30 dk · 5 km              │  ← plansız kayıt (dolu, etiketsiz)
│ ─────────── şimdi 14:05 ───────────      │
│ 16:00 ○ İngilizce dinleme · 30 dk        │  ← bekleyen plan (çerçeve)
│ Gün içinde ○ 20 sayfa oku                │
│                                          │
│ [ Günü kapat ]  (akşam saatinde belirir) │
└──────────────────────────────────────────┘
```

Öğe durumları (tek görsel dil):

| Durum | Görünüm | Dokununca |
|---|---|---|
| Bekleyen plan | Çerçeveli daire ○ | Plan düzenle sheet'i; sağda **Başla / Tamamla** |
| Kısmi plan (hedefin bir kısmı) | Yarım dolu ◐ + `12/20` | Kalanı kaydet |
| Karşılanmış plan | Dolu ● + ✓, altında kayıt özeti | Plan düzenle; alttaki kayda dokununca kayıt ayrıntı paneli |
| Elle işaretlenmiş plan (kayıtsız) | Dolu ● + ✓ (soluk) | "Kayıt ekle" önerisi |
| Plansız kayıt | Dolu ●, etiketsiz | Kayıt ayrıntı paneli |
| Kaçan plan (saati geçti) | Çerçeve, soluk metin, **kırmızı yok** | Tamamla / Yarına taşı / Sil |

### 4.2 Plan ↔ kayıt bağlantısı (iki yönlü)

**A. Kayıttan plana (otomatik eşleşme)**
Bir alan kaydı kaydedilince (sınav, kitap, spor, dil) aynı gündeki açık planlar arasında eşleşme aranır:

1. Aynı `module` + aynı `refId` (kitap/ders/dil/branş) → **kesin eşleşme**, sessizce bağlanır.
2. Aynı `module`, farklı/boş `refId` → kayıt formunun altında öneri çipi: *"09:00 Matematik planını karşılasın mı?"* (varsayılan açık).
3. Eşleşme yok → kayıt plansız (ekstra) olarak, etiketsiz akışa düşer; hiçbir soru sorulmaz.

Hedefli planlarda tamamlanma kayıtların toplamından hesaplanır (12 + 8 sayfa ≥ 20 → tamam). Süre planlarında kayıt süresi ≥ planlanan sürenin %80'i → tamam (eşik `shared`'da sabit).

**B. Plandan kayda ("Tamamla")**
Alana bağlı planda **Tamamla** artık doğrudan `done` çevirmez; ön doldurulmuş kayıt sheet'i açar:

- Sınav planı → TopicLogForm (ders, hedef soru sayısı, blok süresi dolu)
- Kitap planı → ProgressForm (kitap, son sayfa + hedef)
- Spor / Dil → ilgili form (branş/dil, süre dolu)
- Altta ikincil düğme: **"Kayıtsız işaretle"** (veri girmek istemeyen için kaçış yolu)

Genel (alansız) planlar eskisi gibi tek dokunuşla tamamlanır.

### 4.3 Ortadaki **+** : iki mod

Sheet açılınca üstte segment: **Yaptım** | **Planla** (varsayılan: son kullanılan; ilk kez *Yaptım*).

- **Yaptım**: alan ızgarası (Sınav, Kitap, Spor, Dil, Genel) → ilgili kısa form → kaydet. Üstte "Son kayıtlar" çipleri (ör. *Matematik 40 soru*, *Koşu 30 dk*) tek dokunuşla tekrar.
- **Planla**: bugünkü `PlanForm` (değişmez).

Bugün'deki "Hızlı kayıt" yatay şeridi bu sheet'e taşınır (aynı işi yapan iki giriş noktası azalır).

### 4.4 Güne başla / Günü kapat

**Güne başla** (günün ilk açılışında, mantıksal gün başladıktan sonra):
- Gerçek uyanış saati (varsayılan: şimdi, kaydırılabilir).
- Dünden kalan bitmemiş planlar: **Bugüne taşı / Bırak** (toplu).
- Bugünün planı tek bakışta; "Plan ekle" kısayolu.
- Atlanabilir; atlanırsa ilk kayıtla gün başlamış sayılır.

**Günü kapat** (planlanan yatış saatinden 1 sa önce görünür, istenirse daha erken de açılır):
1. Özet: plan tamamlanma `3/4`, ekstra kayıt sayısı, alanlara göre süre, uyanık kalınan süre.
2. Bitmeyen planlar: **Yarına taşı / Bırak**.
3. Ruh hali (5'li, tek dokunuş) + isteğe bağlı kısa not.
4. Yatış saati (varsayılan: şimdi) → **Günü kapat**. Gün arşivlenir; kapalı gün yine düzenlenebilir.

Bildirim (gün kapatma hatırlatması) yalnızca kullanıcı açarsa; ilk açılışta izin istenmez.

### 4.5 Sekme yapısı

`Bugün · Plan · (+) · Günlük · Alanlar`

- **Aktiviteler → Günlük**: geçmiş günlerin arşivi. Aynı birleşik akış bileşeni (salt okunur ağırlıklı) + kapalı günün özeti (ruh hali, not, plan oranı). Gün oku yerine üstte hafta şeridi (`WeekStrip` yeniden kullanılır).
- **Plan**: gelecek ve haftalık planlama; değişmez.

## 5. Veri modeli değişiklikleri

### 5.1 Kayıt → plan bağı (sunucu, tek doğruluk kaynağı)

- `StudySession.PlanBlockId: Guid?` ve `SportSession.PlanBlockId: Guid?` (+ migration). Spor yansıması (`MirrorSport`) bu alanı da taşır.
- Kayıt oluşturma/güncelleme komutları ve DTO'lar `planBlockId` alır; `GET sessions` döner.
- Silme: kayıt silinirse plan yalnızca **kayıttan türeyen** tamamlanmaysa yeniden açılır.

Neden kayıt tarafında? Plan cihaz-önce ve çevrimdışı çalışıyor; bağı kayda koymak plan eşitleme kuyruğuna (`planSync`) çakışma yükü eklemez.

### 5.2 Plan bloğu

`PlanBlock` → `completion?: "manual" | "logged"` (nasıl tamamlandığı; akıştaki soluk/dolu ayrımı ve geri alma için). Sunucuda `DailyTimelineActivity.Status` ile eşlenir (gerekirse enum'a `Logged` eklenir).

Kayıt eşleşince mobil ayrıca planı yerelde hemen `done` yapar (iyimser), böylece çevrimdışı/yanıt öncesi de akış doğru görünür.

### 5.3 Gün

`DayPlanData` / `DailyTimelineDay` yeni alanlar (hepsi isteğe bağlı):

| Alan | Anlam |
|---|---|
| `startedAt` | Gerçek uyanış (Güne başla) |
| `closedAt` | Gerçek yatış (Günü kapat) |
| `mood` | 1–5 |
| `note` | Gün sonu notu (kısa, kişisel içerik → log/Sentry'ye gitmez) |

Mevcut `wake` / `sleep` **planlanan** aralık olarak kalır.

### 5.4 `packages/shared` (saf, Vitest testli)

- `buildDayFeed(plan, activities, nowMinutes)` → `DayFeedItem[]` (bekleyen / kısmi / karşılanmış / ekstra / kaçan; kronolojik, "gün içinde" en sonda).
- `matchActivityToPlan(activity, blocks)` → `{ kind: "exact" | "suggest" | "none", blockId? }`.
- `planProgress(block, linkedActivities)` → `{ value, target, done }`.
- `summarizeDay(plan, activities)` → Günü kapat özeti.
- `logicalDayKey(date, boundaryHour = 4)` → gece 00:00–04:00 arası kayıtlar önceki güne yazılır (geç yatanlar için).

## 6. Fazlar

Her faz tek başına yayınlanabilir ve kullanıcıya değer verir.

| Faz | Kapsam | Sunucu değişikliği |
|---|---|---|
| **F1 — Birleşik akış** | `buildDayFeed` + `DayFeed` bileşeni; Bugün'de "Bugünün planı" → "Gün akışı" (plan + kayıtlar + Ekstra). Eşleşme yalnızca istemcide, `module`+`refId`+gün ile tahmin edilir (bağ yok). Aktiviteler ekranı aynı bileşeni kullanır. | Yok |
| **F2 — Kalıcı bağ** | `PlanBlockId` (migration, DTO, komutlar); kayıt formlarına eşleşme çipi; alan planında **Tamamla** → ön doldurulmuş form; hedef ilerlemesi; silmede geri açma. | Var |
| **F3 — İki modlu +** | *Yaptım / Planla* segmenti, alan ızgarası, son kayıt çipleri; Bugün'deki Hızlı kayıt şeridi kaldırılır. | Yok |
| **F4 — Gün ritüelleri** | Güne başla / Günü kapat, yarına taşı, ruh hali + not, gün alanları; Aktiviteler → **Günlük** sekmesi. | Var (gün alanları) |
| **F5 — İsteğe bağlı** | Başlat–durdur sayacı, gün kapatma hatırlatması (opt-in), ana ekran widget'ı. | Duruma göre |

## 7. Uç durumlar

- **Gece yarısı**: 01:30'da girilen kayıt `logicalDayKey` ile önceki güne düşer; Günü kapat o günü kapatır.
- **Tekrarlayan plan örneği** eşleşince o gün için kalıcılaşır (mevcut `planStore` davranışı korunur).
- **Bir plana birden çok kayıt**: ilerleme toplanır; akışta plan altında kayıtlar alt satır olarak listelenir.
- **Bir kayıt birden çok plana**: izin yok; en erken açık kesin eşleşme seçilir.
- **Çevrimdışı**: kayıtlar şu an ağ gerektiriyor; F1–F3'te akış son bilinen kayıtları gösterir, hata durumunda plan tarafı yine çalışır. (Kayıt çevrimdışı kuyruğu ayrı iş.)
- **Plan bloğu olmayan kayıt** (eski kayıtlar, plandan bağımsız girişler): `PlanBlockId` boş → istemci F1 tahmini eşleşmesiyle gösterilir.
- **Geçmiş gün düzenleme**: kapalı gün düzenlenebilir; özet yeniden hesaplanır.

## 8. Kabul ölçütleri

- Matematik 40 soru kaydı girilince aynı günün "Matematik 40 soru" planı ek dokunuş olmadan tamamlanır.
- Alan planında **Tamamla** ile girilen kayıt ilgili alan istatistiğinde görünür.
- Plansız kayıt Bugün akışında doğru saatte, etiketsiz görünür.
- **+** → *Yaptım* → son kayıt çipi ile kayıt ≤ 3 dokunuş.
- Günü kapat sonrası Günlük sekmesinde ruh hali, not ve plan oranı görünür.
- Erişilebilirlik: her akış öğesinin `accessibilityLabel`'ı durumunu söyler ("Tamamlandı, kayıtla"…); dokunma alanları ≥ 48dp; yeni renk çiftleri `tokens-contrast.test.ts`'e eklenir.

## 9. Test planı

- `shared`: `buildDayFeed`, `matchActivityToPlan`, `planProgress`, `summarizeDay`, `logicalDayKey` (Vitest, tablo tabanlı).
- Mobil (RNTL v14): `DayFeed` durum render'ı, Tamamla → form açılır, eşleşme çipi, +'nın iki modu, Günü kapat akışı.
- API: `PlanBlockId` ile kayıt oluştur/güncelle/sil, sahiplik testleri (`Ownership/*` deseni).

## 10. Açık sorular (onay gerekli)

1. ~~Plansız kayıt etiketi: **"Ekstra"** mı, yoksa etiketsiz mi?~~ Etiketsiz.
2. Alan planında **Tamamla**, kayıt formunu varsayılan olarak açsın mı (öneri: evet, "Kayıtsız işaretle" kaçış yoluyla)?
3. Mantıksal gün sınırı saati: **04:00** uygun mu?
4. Aktiviteler sekmesinin adı: **Günlük** mü, **Geçmiş** mi?
