# apps/mobile — Uçtan uca denetim raporu

> Tarih: 2026-10-18 · Kapsam: `apps/mobile` (app/, src/features/*, src/components, src/api, src/auth, src/state) + mobilin kullandığı `packages/shared` / `packages/api-client`.
> Dayanak: `apps/mobile/CLAUDE.md`, `docs/mobile/05`–`08`. Kodda değişiklik yapılmadı.
> Çalışma ağacındaki commit'lenmemiş değişiklikler (tekrarlayan plan bitişi, library/, today/) olduğu gibi denetlendi.
> Satır numaraları 2026-10-18 çalışma ağacına göredir. "Doğrulandı" işaretli bulgular kod okunarak ayrıca teyit edildi.

## 0. Özet

- **Kalite kapıları yeşil:** `lint` 0 uyarı (çalışması ~7 dk sürüyor), `type-check` temiz, `test` 34 suite / 370 test geçti.
- **En büyük risk plan eşitlemesi.** Üç senaryoda sessiz veri kaybı ya da çift plan oluşabiliyor. Bunlardan biri, şu an denenen "bu ve sonraki günler" bölme kodunda.
- **Altyapı:** Sprint 1'in üç işi kodda yok. Belgede biri "tamam" görünüyor:
  - S1-5 persister + çevrimdışı bandı (belgede tamam görünen bu)
  - S1-7 Sentry
  - S1-4 api-client çekirdeği
- **Kurallara uyum:** Tasarım kurallarına genel uyum iyi. Sık görülen ihlaller:
  - 4 durum (iskelet / boş / hata / çevrimdışı) eksik
  - Geri alınamayan silmeler
  - 200 satırı aşan dosyalar
  - Özellikler arası iç import'lar
  - Birkaç ham hex ve 12sp altı metin
- **Ölü kod:** Kayda değer miktarda.
  - `packages/shared` içinde 4 dosya tamamen kullanılmıyor.
  - `CompactCounter` bileşeni kullanılmıyor.
  - 4 API metodu hiç çağrılmıyor.

Önem: **Y** = yüksek, **O** = orta, **D** = düşük.

---

## 1. Yüksek önemli bulgular (önce bunlar)

| # | Yer | Ö | Sorun | Öneri |
|---|---|---|---|---|
| 1 | `features/plan/planStore.ts:428-447` ↔ `apps/api/.../RecurringPlanCommandHandler.cs:139-143` | Y (doğrulandı) | "Bu ve sonraki günler" bölmesinde istemci kalıcılaşmış örneği silip `recurringInstanceId(nextRule.id, dateKey)` kimliğiyle yeniden yazıyor. Sunucu ise eski `materialized.Id`'yi koruyup yalnızca bağlantıyı değiştiriyor. Gün gönderimi 409 alınca `mergeDayPlans` iki kimliği de tutuyor ve o gün plan **iki kez** görünüyor. Kural bittiğinde (`weekdays` boş) aynı şey olur: istemci `createId()`, sunucu `Guid.NewGuid()` kullanıyor. Bu kod şu an commit'lenmemiş, deneniyor. | İki taraf aynı kimliği kullansın: ya mevcut kimlik korunsun ya da istemcinin ürettiği kimlik `updateRule` isteğiyle gönderilsin. Bölme + 409 için entegrasyon testi eklenmeli. |
| 2 | `features/plan/planSync.ts:203-206` | Y (doğrulandı) | `applyMergedDay` false dönünce (gün bu arada yerelde değişmişse) birleşik hal atılıyor, ama taban yine `remote` olarak ilerletiliyor. Sonraki denemede yerel hal, taban = sunucu olduğu için 409 almadan PUT ediliyor. Başka cihazdan eklenen planlar **sunucudan siliniyor**. | Yazma başarısızsa tabanı ilerletmeyin, ya da yeni yerel hali `remote` ile hemen yeniden birleştirin. |
| 3 | `features/plan/planSync.ts:128-147` | Y (doğrulandı) | 400/403/404/409 gibi 4xx yanıtlar "kalıcı hata" sayılıp sessizce kuyruktan atılıyor. Ardından `pullDay` yerel değişikliği sunucu haliyle eziyor. Atılan bir `createRule`, ona bağlı `updateRule` ve gün işlemlerini de zincirleme düşürüyor. | Atılan işlemleri bir "ölü kuyruk"ta saklayın. O günü kirli işaretleyip çekmede ezilmesini engelleyin. Kullanıcıya nazik bir "bazı değişiklikler eşitlenemedi" bilgisi gösterin. |
| 4 | `features/islam/IslamScreen.tsx:124-128`, çipler `~:171` | Y (doğrulandı) | Haftalık namaz bölümündeki çipler, ay verisi yüklenirken ya da sorgu hata verdiğinde de basılabiliyor. O sırada `dayRecord` boş gün döndürüyor ve upsert günün tamamını gönderiyor. Sunucudaki işaretler `false` ile ezilebilir. TodayCard'da bu durum `disabled={!days.data}` ile zaten engelleniyor. | Veri gelene kadar çipleri `disabled` yapın. Hata durumunda `QueryState` ile "Yeniden dene" gösterin. |
| 5 | `features/today/TodayScreen.tsx:60-70` | Y (doğrulandı) | `focus = timerBlock && timerView && !timerView.finished ? timerBlock : current`. Süre bitince odak `current`'a düşüyor; `current` da bitiş dakikasında (`useNow` 60 sn) kayboluyor. Bu yüzden FocusSession'ın "bitti → Tamamla" hali pratikte hiç görünmüyor ve plan sessizce "kaçan" oluyor. | Bitmiş ama tamamlanmamış planı, kullanıcı Tamamla diyene ya da kapatana kadar odakta tutun (ör. `finishedAt` + tolerans). |
| 6 | `app/_layout.tsx:12-15`, `package.json` | Y | S1-5 belgede tamam görünüyor ama kodda değil: persister (`PersistQueryClientProvider`) yok, NetInfo / `onlineManager` yok, çevrimdışı bandı yok. Çevrimdışı soğuk açılışta Aktiviteler ve alan ekranları boş ya da hata gösteriyor. | AsyncStorage persister ekleyin (`maxAge` = `gcTime`, çıkışta temizlensin). `onlineManager` NetInfo'ya bağlansın. `Screen` içinde global bant gösterin. 05 belgesindeki notu düzeltin. |
| 7 | `app/_layout.tsx`, `package.json` | Y | S1-7 Sentry yok. Expo Router `ErrorBoundary` da export edilmiyor, bu yüzden bir render hatası boş ekranla bitiyor. | `@sentry/react-native` kurun. `beforeSend` ile kişisel içeriği maskeleyin. `export function ErrorBoundary` tanımlayın. |
| 8 | `src/api/client.ts:91,126` | Y | Ana `request()` ve `getAuthOptions` için zaman aşımı yok (yalnızca auth `post` 15 sn ile sınırlı). Askıda kalan bir fetch, sorguyu sonsuza dek `isPending`'de tutar. | Ortak bir `fetchWithTimeout` yazın (AbortController, 15 sn). React Query'nin `signal`'ını iletin. |
| 9 | `src/api/client.ts` ↔ `packages/api-client/src/index.ts` | Y | S1-4 yapılmamış. api-client hâlâ web'e bağlı (`sessionStorage`, sabit `localhost:5000`). Mobil yalnızca tipleri alıyor ve ~55 uç noktayı kendisi yeniden yazıyor. Plan DTO tipleri iki pakette çakışıyor. | `createApiClient({ baseUrl, tokenProvider, onUnauthorized, fetch })` çekirdeğini çıkarın. `client.ts` ince bir adaptöre insin. |
| 10 | `features/profile/AccountCard.tsx` | Y | S6-3 kapsamındaki veri dışa aktarma, hesap silme, `betaEndsAt` ve `minSupportedVersion` mobilde hiç yok. Play Store, uygulama içinden hesap açılabiliyorsa uygulama içi hesap silmeyi zorunlu tutuyor. | Profil'e "Verilerim" kartı ekleyin: JSON dışa aktarma ve onaylı hesap silme. Backend uç noktaları da açılmalı. |
| 11 | `src/state/MobilePreferences.tsx:19-28` | Y | Saat dilimi tercihi etkisiz: yalnızca AsyncStorage'a yazılıyor, hiçbir özellik okumuyor. `updateTimeZone` ve `getUserModules`/`updateUserModules` hiç çağrılmıyor. Modül açma/kapama web ile ayrışıyor ve çıkışta temizlenmiyor. | İki tercih de Query + mutation ile sunucudan okunup yazılsın. Yerel kopya yalnızca önbellek olsun. |
| 12 | `features/library/*` | Y | Kitap için yalnızca "Başla/Devam et" var. Ara ver, düzenle, sil, bitir, yeniden oku ve not/puan yok. API'de `deleteBook` ve `startNewReadingCycle` var (`packages/api-client` ve `BooksController.cs:86`). `notes` ve `rating` DTO'da duruyor, kullanılmıyor. | Kitap detay sayfası veya işlem menüsü ekleyin (sil işlemi geri alınabilir olsun). |
| 13 | `features/sports/SportsWeek.tsx:97`, `language/LanguageScreen.tsx`, `library/LibraryScreen.tsx` | Y | Üç alanda da geçmiş kayıtlar salt okunur. Düzeltmenin tek yolu birkaç saniyelik "Geri al" toast'ı. | Satıra dokununca düzenle/sil sheet'i açılsın. |
| 14 | `features/sports/SportsWeek.tsx:63-97` | Y | Takvim sorgusu hata verdiğinde `isError` kontrol edilmiyor. Ekranda "Antrenman yok" yazıyor; bu yanıltıcı ve yeniden deneme yolu da yok. | Hata dalı ekleyin: "Yüklenemedi · Yeniden dene". |

---

## 2. Eksik / yarım kalmış özellikler

**Gün akışı (08 belgesi): F3 ve F4 başlamamış.**
- `app/(tabs)/_layout.tsx` ve `features/quick-add/QuickAddProvider.tsx` — O. "+" hâlâ yalnızca "Plan ekle" açıyor. "Yaptım / Planla" segmenti, alan ızgarası ve son kayıt çipleri yok.
- F4 — O. Güne başla / Günü kapat, ruh hali + not, "yarına taşı" ve "Günlük" sekmesi (şu an "Aktiviteler") yok.
- `logicalDayKey` (04:00 sınırı, 08 §7) — O. Hiçbir yerde uygulanmamış.
  - `TodayScreen.tsx:43` ve `QuickAddProvider.tsx:44` takvim gününü kullanıyor.
  - 00:30'da açan kullanıcı boş bir "yeni gün" görüyor.
  - Öneri: `packages/shared` içine `logicalDayKey` ekleyin; Bugün ve Hızlı ekle bunu kullansın.

**Kayıt zamanı:**
- `features/activity/api.ts:56` — O. `occurredAt = session.createdAt`. Geçmiş tarihe girilen sınav kaydı akışta giriş saatine konuyor; plan eşleşmesindeki saat mesafesi de bu yüzden yanlış hesaplanıyor. Geçersiz bir tarihte `toISOString()` RangeError fırlatıyor ve tüm sorgu düşüyor.
  - Öneri: DTO'daki `sessionDate`/oturum zamanını kullanın; parse işlemini güvenli yapın.

**Bildirim / zamanlayıcı:**
- `features/today/FocusSession.tsx` — Y.
  - Süre bitince `announceForAccessibility` çağrılmıyor.
  - `expo-notifications` kurulu olmadığı için ekran kilitliyken bitiş bildirimi de yok (S5-1 kabul kriteri).
  - Öneri: `finished` false'tan true'ya geçerken duyuru yapın; bitiş anı için yerel bildirim planlayın. Bu, S4-5'teki izin akışıyla birlikte ele alınmalı.
- `TodayScreen.tsx:60-70` + `packages/shared/src/focus-timer.ts` — O.
  - Tek bir sayaç yuvası var. A planı duraklatılıp uzatılırsa, saati gelen B planı görünmeden "işliyor".
  - A, akışta `end <= now` olduğu için "kaçan" görünürken hâlâ odakta kalıyor.
- `features/today/focusTimerStore.ts:36-47` — D.
  - Hidratasyon bitmeden `state=null` geliyor; ilk karede yanlış kart görünüyor.
  - Eski günden kalan state hiç temizlenmiyor.
  - Store için test yok.

**Plan ekranı:**
- `features/plan/PlanScreen.tsx:117-135` — O. Satırlara `status`/`progress` geçmiyor ve tamamlama doğrudan `toggleDone`. Kayıtla karşılanmış alan planı Plan'da açık görünüyor ve `PlanLogSheet` atlanıyor; davranış Bugün ekranıyla tutarsız.
- `features/plan/PlanForm.tsx:127-129,175` — D. "Sayıyla" seçimi saklanmıyor; tekrar açılınca "Tarihte" görünüyor. "12 kez"in hangi günden sayıldığı belirsiz.
  - Öneri: ipucu "bu günden itibaren 12 kez" olsun.
- `PlanForm.tsx:263,323-329` — D.
  - Bitiş geçersizken bile özet hapında "…'e kadar" yazıyor.
  - Bitiş tarihi yalnızca ±7 gün adımla değişiyor; tarih seçici yok.

**Alanlar:**
- `features/sports/api.ts:63-106` — O. Spor programı yalnızca AsyncStorage'da duruyor; cihaz değişince kayboluyor. Sunucudaki RecurringPlans ile paralel ikinci bir "tekrar" kavramı oluşturuyor.
  - Öneri: programı tekrarlayan plan altyapısına taşıyın.
- `features/budget/api.ts`, `BudgetScreen.tsx:117` — O.
  - Kayıt düzenleme yok; backend'de `PUT` var.
  - Yeni kayıt her zaman bugüne yazılıyor (`entryDate: toDateKey(new Date())`); Geçmiş'te seçili gün yok sayılıyor.
- `features/exams/MockExamsTab.tsx` — O. Denemeler silinemiyor ve düzenlenemiyor; yanlış bir giriş net trendini kalıcı olarak bozuyor. Backend'de `DELETE` de yok.
- `features/library/LibraryScreen.tsx:64`, `AllBooksScreen.tsx` — O. Okuma kaydında ve durum değişikliğinde "Geri al" yok; Spor ve Dil'de var.
- `features/language/LanguageScreen.tsx` — D. Dil alanında haftalık hedef ve gün grafiği yok; Kitap ve Spor'da var.

**Altyapı:**
- `src/i18n/tr.ts` yok (07 §3.5) — O. Önce `components/ui` ve `api/errors.ts` metinleri taşınmalı.
- `eas.json`, `package.json` — O.
  - `update:preview` betiği var ama `expo-updates`, `runtimeVersion` ve `updates.url` yok; EAS Update çalışmaz.
  - `APP_ENV` hiçbir yerde okunmuyor.
- Splash: `app/_layout.tsx:54` — D. `return null` dönülürken `expo-splash-screen` tutulmuyor; açılışta boş ekran parlaması oluyor.
- Azaltılmış hareket desteği hiç yok — O. `Sheet` her durumda `animationType="slide"`, Stack her durumda `slide_from_right` (`app/_layout.tsx:64`). `motion` token'ları hiç kullanılmıyor.

---

## 3. İyileştirmeler

### 3.1 Plan eşitlemesi ve plan deposu (bölüm 1'deki 1–3 dışında)

| Yer | Ö | Sorun | Öneri |
|---|---|---|---|
| `planStore.ts:267-271` | O | `saveDayPlan` önce diske yazıp sonra kuyruğa ekliyor. Arada uygulama kapanırsa değişiklik hiç gönderilmiyor ve sonraki `pullDay` bunu eziyor. | Önce kuyruğa ekleyin ya da "kirli gün" bayrağı tutun. |
| `planSync.ts:118-142` | O | Kuyruk baştan tıkanabiliyor. Sürekli 5xx alan tek bir işlem kuyruğu durduruyor. Geri çekilme (backoff), deneme sayacı ve "bağlantı geldi" tetikleyicisi yok. | Üstel geri çekilme ve işlem başına deneme sayacı ekleyin; NetInfo'nun bağlandı olayında `flushPlanSync` çağırın. |
| `planStore.ts:228-245` + `planSync.ts:257-263` | O | Çıkışta süren `flushing` döngüsü durmuyor. Hızlı çıkış + başka hesapla giriş durumunda eski hesabın işlemleri yeni oturumla gönderilebilir. | Döngüye `generation` ya da AbortSignal kontrolü ekleyin. |
| `planStore.ts:151` | O | Bekleyen işlem yüzünden çekilmeyen gün `pulledDays` içinde kalıyor; o oturumda bir daha tazelenmiyor. | Erken dönüşte günü setten silin ya da flush bitince yeniden çekin. |
| `planStore.ts:152-180` | D | `cache !== before` kontrolünden sonra hâlâ `await` var; arada yapılan bir kullanıcı düzenlemesi ezilebilir. | Karşılaştırmayı yazmadan hemen önce, senkron olarak yapın. |
| `BlockEditorSheet.tsx:31` | O (doğrulandı) | Panel kapalıyken `useDayPlan("")` çalışıyor. Sonuç: `GET /daily-timeline/` isteği gidiyor ve her öne gelişte tekrarlanıyor. | `useDayPlan(dateKey \| null)` desteği ekleyin. |
| `planStore.ts:219-225` | O | `cache` hiç boşaltılmıyor ve öne her gelişte önbellekteki tüm günler yeniden çekiliyor. 10 hafta gezinince her öne gelişte ~70 GET isteği gidiyor. | Yalnızca görünen hafta ve bugün tazelensin; LRU sınırı koyun. |
| `planStore.ts:434,459` | O | Seri "bu günden itibaren" düzenlenip bugün seçimden çıkarılırsa ya da `removeFrom` çağrılırsa, bugünün **tamamlanmış** örneği siliniyor ve geçmiş kaybolur. | `done` olan örneği tekil plan olarak koruyun. |
| `planStore.ts:398-463` | O | Gelecek günlerde "yalnızca bu gün" ile kalıcılaşmış örnekler, bölmeden sonra eski `recurringId` ile kalıyor. Sonuç: o gün çift plan ya da yetim örnek oluşuyor. | Bölmede `dateKey` sonrasındaki eski kural bloklarını taşıyın ya da temizleyin. |
| `BlockEditorSheet.tsx:33-38` | D | Kapanmış (bölünmüş) bir kuralın geçmiş örneğinde de "Bu ve sonraki günler" seçeneği çıkıyor. Bitiş "Süresiz" seçilirse sonraki kuralla çakışıyor. | Kapanmış kuralda seri düzenlemeyi gizleyin ya da kuralın `endDate`'iyle sınırlayın. |
| `planSync.ts` (test yok) | O | Eşitleme kodunun kendi test dosyası yok. Test edilmeyen senaryolar: `applyMergedDay` false yolu, bölme + 409, `endDate` payload'u, 4xx sonrası çekme. | `planSync.test.ts` yazın. |
| `PlanForm.tsx:187-200`, `BlockEditorSheet.tsx:78-90` | D | Çift dokunuşa karşı koruma yok; aynı plan ya da kural iki kez oluşabilir. `void` ile bırakılan promise hataları kayboluyor. | Gönderim sırasında düğmeyi kilitleyin; hata olursa nazik bir mesaj gösterin. |

### 3.2 Ağ, oturum, sorgu varsayılanları

| Yer | Ö | Sorun | Öneri |
|---|---|---|---|
| `app/_layout.tsx:15` | O | `retry: 1` 4xx yanıtları da tekrar deniyor. `gcTime` varsayılan (5 dk), bu yüzden persister eklenince uyumsuz olacak. Mutation varsayılanı yok. | 4xx'te (408/429 hariç) yeniden denenmesin; `gcTime` 24 saat olsun ve persister `maxAge` ile eşit tutulsun. |
| `auth/session.ts:176-180` + `client.ts:131` | O | Yenileme yarışı: eski token'la giden isteğin 401'i, yenileme bittikten sonra gelirse yeni token siliniyor ve ikinci bir rotasyon başlıyor. | `handleUnauthorized(usedToken)` kullanın; token zaten değişmişse yenilemeden dönsün. |
| `auth/session.ts:54-59` | O | Token'lar önce belleğe, sonra SecureStore'a yazılıyor. SecureStore yazımı başarısız olursa diskte iptal edilmiş eski refresh token kalıyor. Bir sonraki açılışta "reuse" algılanıyor ve kullanıcı zorla çıkışa düşüyor. | Önce SecureStore'a yazın; hatayı kişisel veri içermeden raporlayın. |
| `auth/session.ts:117-127` | D | SecureStore okuması hata verince bozuk kayıt silinmiyor; her açılışta aynı hata tekrarlanıyor. | `catch` içinde `tokenStore.clear()` çağırın. |
| `client.ts:135-143` | O | Problem Details yalnızca 400 ve 429'da okunuyor. 5xx mesajı eyleme dönük değil. Gövdesiz 200 yanıtta `json()` SyntaxError fırlatıyor. | `errors.ts` içinde durum kodu → Türkçe ve eyleme dönük mesaj tablosu kurun; `json()` çağrısını korumaya alın. |
| `api/errors.ts:8` | O | `NETWORK_ERROR_MESSAGE` ("Telefon ve bilgisayar aynı ağda…") geliştirme ortamına özgü; üretimde yanıltıcı. | Üretimde "İnternet bağlantını kontrol edip tekrar dene." gösterin; geliştirme metnini `__DEV__` ile koşullayın. |
| `components/ui/QueryState.tsx:24-40` | O | Yükleme iskelet değil spinner. Her hata "Bağlantı sorunu" başlığıyla gösteriliyor (403 ve 500 dahil). Önbellekte veri varken oluşan yenileme hatası hiç görünmüyor. | Hata türüne göre başlık/ikon seçin; "son güncelleme · yenilenemedi" notu ekleyin; ekrana özel iskeletler yazın. |
| `features/auth/SignInScreen.tsx:26`, `PasswordResetForm.tsx:17`, `profile/EmailVerification.tsx:11` | O | Hata metni yardımcısı üç kez kopyalanmış. Ham `Error.message` gösterildiği için İngilizce ağ mesajı kullanıcıya sızabiliyor. | `MobileApiError`'ı tanıyan tek bir ortak yardımcı kullanın. |

### 3.3 Durum ekranları ve mutasyon geri bildirimi

- `TodayScreen.tsx:104-146` — O. İskelet yok. `plan === null` iken "Plan ekle" CTA'sı titriyor; aktiviteler yüklenirken boş durum anlık görünüyor.
- `PlanScreen.tsx:43,105` — O. `null` boş plana çevriliyor, bu yüzden "Bu gün boş" yanıp sönüyor. Bekleyen ya da başarısız eşitleme hiç gösterilmiyor.
- `ActivityScreen.tsx:104` — D. Yükleme durumu düz metin. Sorgu hatası için `getMutationError` kullanılıyor (isim yanıltıcı).
- `TodayScreen.tsx:93,131` — O. Aşağı çekip yenileme planı sunucudan çekmiyor; `refreshPlansFromServer` (`planStore.ts:219`) eklenmeli.
- `IslamScreen.tsx` (TodayCard) — O. `days` ya da `quran` sorgusu hata verirse ekranda sonsuza kadar "…" ve "Hatim bilgisi yükleniyor…" kalıyor.
- `BudgetScreen.tsx` (Geçmiş/Dağılım) — O. `entries.data ?? []` yüzünden yükleme ya da hata durumunda "kayıt yok" yazıyor.
- `ExamsScreen.tsx` — O. Üç sorgunun hataları `?? []` ile yutuluyor; kullanıcı "0/N konu" görüp verisinin silindiğini sanabilir.
- `AccountCard.tsx:22-25` — O.
  - `me` hata verirse "Hesabın yükleniyor…" sonsuza kadar kalıyor.
  - Yalnızca `signOutEverywhere` hatası gösteriliyor, `signOut` hatası görünmüyor.
  - "Tüm cihazlardan çıkış" için onay adımı yok.
- `PlanSubjectPicker.tsx:113-117` — D. Dil profilleri yüklenemezse "Henüz dil eklenmemiş" yazıyor. Kitap, ders ve kayıt panelindeki hatalarda "Tekrar dene" düğmesi yok.
- `onError` olmayan mutasyonlar — O. Bunlarda hatalar sessizce kayboluyor:
  - `LibraryScreen.tsx:158` (`changeStatus`), `AllBooksScreen.tsx:45`
  - `SportsScreen.tsx:126,337`, `LanguageScreen.tsx:48` (geri al mutasyonları)
  - `ExamsScreen.tsx` (hedef, sınav değiştirme, geri al)
  - `BudgetScreen.tsx:214` (silme)
- Satır bazlı `busy` — D. `isPending` tüm satırlarda ortak olduğu için yanlış satır kilitleniyor: `LibraryScreen.tsx:188`, `BudgetScreen.tsx`.
- `islam/api.ts:68-85` — D. Art arda dokunuşta ilk istek hata verirse geri alma sonraki işareti de siliyor.
  - Öneri: mutasyonları `scope` ile sıraya alın ya da yalnızca değişen alanı gönderin.

### 3.4 Performans

- `activity/api.ts:28-33` — O. Gün değiştikçe o ayın tüm spor takvimi yeniden çekiliyor. Öneri: ay bazlı sorgu + `select`.
- `TodayScreen.tsx:46,125` — O. Ağır `DashboardSummaryDto` yalnızca `todayMinutes` için çekiliyor. Oysa `feed.summary.loggedMinutes` (`day-feed.ts:164`) zaten hesaplanıyor ama kullanılmıyor, ve iki değer farklı olabiliyor.
- `language/api.ts:22` — O. `getStudySessions()` tüm modüllerin tüm geçmişini çekip istemcide süzüyor; veri sınırsız büyüyor.
- `LibraryScreen.tsx:271-304,477,510` — O.
  - `weeklyReading` iki kez hesaplanıyor.
  - `pagesOn` her gün için tüm kitapları ve oturumları tarıyor.
  - `useMemo` hiç yok.
  - Öneri: dateKey → sayfa haritasını bir kez hesaplayıp memo'layın.
- `AllBooksScreen.tsx:103` — O. `FlatList` kullanılıyor ve boş sonuç durumu yok. Kural 50+ öğede FlashList istiyor; paket kurulu değil.
- `MockExamScreen.tsx` — D. Taslak her tuş vuruşunda AsyncStorage'a yazılıyor. Öneri: 500 ms debounce.
- `quranApi.ts` — D. `staleTime` yok; TodayCard ve QuranSection mount'larında tekrar fetch ediliyor.
- `lint` ~7 dk sürüyor — D. CI ve yerel geri bildirim çok yavaş. Öneri: tip bilgili kuralları ve önbelleği (`--cache`) gözden geçirin.

### 3.5 Erişilebilirlik

- `BlockRow.tsx:74` — D (doğrulandı). Onay kutusunun etiketi işaretsizken de "… tamamlandı" diyor. Öneri: "X'i tamamla" + `accessibilityState.checked`. Tekrar ikonu etiketi (`:101`) buton içinde okunmuyor.
- `announceForAccessibility` neredeyse hiç yok — O. Yalnızca `BlockRow.tsx:59`'da var. `StatusMessage` ve `UndoToast` `accessibilityLiveRegion` kullanıyor, bu da yalnızca Android'de çalışıyor.
  - Öneri: `StatusMessage` ve `UndoToast` içinde duyuru yapın; zamanlayıcı bitişini de duyurun.
- 48dp altı dokunma alanları — O.
  - `WeekStrip.tsx:71-79` (~45dp)
  - `MonthlyCalendar.tsx:98` (~43dp)
  - `PeriodHeatmap.tsx:73,148` (kompakt 36dp, büyük ~46dp)
  - `Chip.tsx:88` SegmentedControl (44)
  - `AllBooksScreen.tsx:79` ve `TopicsTab.tsx:60` arama temizleme (44)
- 12sp altı / sınırsız küçülme — O.
  - `BookCover.tsx:76` `fontSize: 9`
  - `adjustsFontSizeToFit` kullanılıp `minimumFontScale` verilmeyen yerler: `TodayScreen.tsx:189`, `StatTile.tsx:8`
- `SignInScreen.tsx` — D. E-postada "ileri"ye basınca şifreye odak geçmiyor. Misafir girişi düğmesinde meşgul durumu yok.
- `tokens-contrast.test.ts` — D. Eksik çiftler: `success/surfaceRaised`, `primary/background`, `textSecondary/primarySoft`. Grafikler için metin dışı 3:1 kontrolü yok.

---

## 4. Tasarım / UX iyileştirmeleri (06 kurallarına uyum)

**Yıkıcı eylemler geri alınamıyor (06 §1.4):**
- O. Bugün'de plan silme (`TodayScreen.tsx:155`) ve "Bitir" toast'ında `onUndo` yok.
- O. Plan ekranında silmede de yok; "Tekrarı bu günden itibaren sil" onaysız.
- O. Kullanılmayan bir yol yok: `SportsProgram.tsx:142` "Planı sil" onaysız ve geri alınamaz.
- O. `BudgetScreen.tsx:208-214` silmede Vazgeç yok.
- Öneri: `UndoToast` hazır; her yıkıcı eylem önceki hali saklayıp geri alma sunsun.

**Boş durum = durum + tek CTA (06 §8):**
- D. `TodayScreen.tsx:142-146` boş durumunda CTA yok; metin "Ortadaki + ile" diye yönlendiriyor. Öneri: `actionLabel="Plan ekle"`.
- D. `AreasScreen.tsx` boş durumda iki CTA yan yana kalıyor; aynı hedefe (`/profile`) üç giriş var.

**Ham değerler / token dışı (06 §4):**
- O. `moduleCatalog.ts:28-69` modül renkleri ham hex; koyu temaya uymuyor ve kontrast testinin dışında kalıyor. 06 §4 son maddesi de bunun token'a alınmasını öngörüyor.
- D. Ham tipografi ve boşluk değerleri:
  - `LibraryScreen.tsx:432` `goalVisual` modül seviyesinde renk nesnesi
  - `AreasScreen.tsx:81` `borderRadius: 16`
  - `app/(tabs)/_layout.tsx:36,86` (`height: 74`, `fontSize: 12`)
  - `SportsScreen.tsx:351` (`fontSize: 40`)
  - `OverviewTab.tsx` (`fontSize: 48`)
  - `AddLanguageForm.tsx:100`
  - `PlanScreen.tsx` DayRangeSheet: elle yazılmış birincil Pressable + ham boşluklar
- O. Bu ihlallerin lint'ten geçmesinin sebebi: `eslint.config.js` proje kurallarını zorlamıyor.
  - Öneri: `no-restricted-syntax` ile `StyleSheet.create`, hex literal ve `fontSize < 12` yasaklansın; `eslint-plugin-react-native-a11y` eklensin.

**Alanlar arası tutarlılık:**
- O. "Hafta" iki anlamda kullanılıyor: Kitaplar'da son 7 gün (`readingStats.ts:15`), Spor ve Dil'de Pazartesi–Pazar (`sportsStats.ts:16`, `practice.ts`). Kitaplar'da hafta gezinmesi yok.
- O. Kayıt formlarında tarih ve süre seçimi üç farklı desenle yapılıyor (`ProgressForm`, `SportLogForm`, `PracticeLogForm`). Varsayılan süreler 0/30/20 dk; not sayacı yalnızca Dil'de var.
  - Öneri: ortak `DateQuickPicker` / `DurationField` / `NoteField` bileşenleri.
- D. Hedef davranışı farklı: Spor'da hedef her zaman 150 dk ile geliyor ve kaldırılamıyor, düzenlemek için hero kartına gizli bir dokunuş gerekiyor. Kitap'ta hedef isteğe bağlı ve kalem ikonuyla düzenleniyor.
- D. Gün başlığı biçimi birkaç yerde ayrı ayrı yazılmış: `TodayScreen.tsx:99`, `ActivityScreen.tsx:45`, `modules/shared.ts`, QuranSection.
- D. `ExamsScreen` ve `IslamScreen`'de `ScreenHeader showBack` mantığı elle kopyalanmış.

**Akış ayrıntıları:**
- D. `FocusCard.tsx:86` "Yarını planla" `/plan`'ı açıyor ama yarına gitmiyor. Öneri: `/plan?date=<yarın>`.
- D. `TodayScreen.tsx:162-166` "Sıradaki plana X var" dipnotu FocusCard'daki bilgiyi tekrarlıyor.
- D. `WeekStrip.tsx` gün noktası tekrar örneklerini de sayıyor. "Her gün" tekrarı varsa tüm günlerde yanıyor ve bilgi değeri kalmıyor.
- D. Geçmiş bir güne tekrar oluşturulunca geçmiş günlerde "yapılmamış" sanal örnekler beliriyor; bu, nazik ton ilkesiyle çelişiyor.
- D. `MockExamScreen.tsx:316` konu testinde onlarca çip var ve arama yok. Mevcut `TopicPicker` kullanılmalı.
- D. `TopicsTab.tsx:190` sonuçlar sessizce 40'ta kesiliyor ama başlık "N konu bulundu" diyor.
- D. `budget/api.ts:35` `maximumFractionDigits: 0` yüzünden 12,50 ₺ "₺13" görünüyor.
- D. `AddBookForm.tsx:20`: "Yazar belirtilmemiş" metni sunucuya veri olarak yazılıyor; `BookRow.tsx:27`'de de ayrıca sabit kodlanmış.
- D. Şifre sıfırlama ve e-posta doğrulamada "Kodu yeniden gönder" için bekleme süresi yok; e-postayı değiştirme yolu da yok.

---

## 5. Ölü kod, tekrar eden mantık, mimari

**Kullanılmayan kod (grep ile doğrulandı, testler hariç):**
- `components/ui/CompactCounter.tsx` — bileşen hiçbir yerde kullanılmıyor.
- `src/api/client.ts` — `getIslamSummary`, `getUserModules`, `updateUserModules`, `updateTimeZone` hiç çağrılmıyor. Ya bölüm 1'deki #11 ile bağlanmalı ya da silinmeli.
- `hooks/useNow.ts:27` `secondsOfDay`
- `features/dashboard/useDashboardSummary.ts:14` `getErrorMessage`
- `features/modules/shared.ts:17` `periodTitle`
- `focusTimerStore.ts:66` `resetFocusTimerForTests` (hiçbir test çağırmıyor)
- `moduleCatalog.ts:13` `actionLabel` alanı (okuyan yok; "Hızlı kayıt" şeridi kaldırılmış)
- `day-feed.ts:164` `summary.loggedMinutes` ve `summary.plans` hiç okunmuyor
- `activity/api.ts` `activityKeys.all`
- `planActions.updateBlock` (`planStore.ts:324`)
- `readingStats.ts:80` `finishedInYear` yalnızca testte kullanılıyor; bir "Bu yıl N kitap" kartına aday.
- Gereksiz `export`'lar:
  - `planSync.ts`: `categoryFor`, `toContentPayload`, `toActivityPayload`, `fromActivityDto`, `fromDayDto`
  - `BlockRow.describeBlock`
  - `PlanForm`: `getInitialDuration`, `PlanDraft`
  - `MonthlyCalendar`: `monthDateKey`, `shiftMonth`
  - `MockExamScreen.resolveRows`, `MockExamsTab.scopeLabels`
  - `SportsWeek.SessionRow`
  - `recurring-plan.ts`: `createRecurringInstance`, `formatRecurrenceEnd`
- `AnalysisTab.tsx:61` `examType` prop'u kullanılmıyor. `sports/api.ts:28` `enabled` parametresi hep `true`.
- `packages/shared` — O. Web, mobil ve api-client'ta (testler hariç) hiç kullanılmayan dosyalar:
  - `study-analytics.ts`, `habit-consistency.ts`, `validation-schemas.ts`, `module-constants.ts` tamamen
  - `domain-types.ts`'in çoğu
  - `getJuzOfPage`, `matchesQuery`, `potentialNet`
  - Barrel üzerinden `zod` mobil bundle'a giriyor olabilir.
  - Not: `habit-consistency.ts` S4-4 için planlı. Silmek yerine barrel'dan çıkarılıp korunabilir.
- `apps/mobile/apps/mobile/node_modules/` — D. Yanlış dizinde çalıştırılmış bir kurulumdan kalan kopya; silinmeli.

**Tekrar eden mantık:**
- Y. Hafta çubuk grafiği iki kez, farklı görsellerle yazılmış: `LibraryScreen.tsx:299-376` ve `SportsWeek.tsx:114-163`. Ayrıca `WeekBars` ve `MiniBarChart` aynı sütun çizimini ayrı ayrı yapıyor.
  - Öneri: ortak `WeekBarChart` + `BarColumn` bileşeni; Dil de bunu kullansın.
- O. Stepper ailesi dağınık: `NumberStepper` / `InlineStepper` / `TimeStepper` / `CountRow` / `CompactCounter`. Basılı tutunca hızlanma yalnızca NumberStepper'da var.
  - Öneri: tek bir `Stepper` çekirdeği olsun, diğerleri ince sarmalayıcı.
- O. Pazartesi hesabı 4 kez yazılmış: `sportsStats.ts:16,80`, `practice.ts`, shared `getWeekDateKeys`. `describeWeekdays` (`sportsStats.ts:157`) shared'daki `formatWeekdays` ile çakışıyor ve gün indeksleri farklı (0–6 / 1–7).
- D. Günlük hedef formülü `Math.max(1, Math.round(x/7))` 4 kez tekrarlanıyor: `readingStats.ts:49`, `LibraryScreen.tsx:598`, `SportsScreen.tsx:334`, `SportsWeek.tsx:67`.
- D. Diğer küçük kopyalar:
  - `DayFeed.tsx:25` `positionOf`, `day-feed.ts`'deki `position`'ın kopyası ve geçersiz saatte farklı varsayılan kullanıyor.
  - `PlanForm.sameDays` ↔ `recurring-plan.ts`
  - `WeekStrip.weekdayLabels` ↔ shared `weekdayShortLabels`
  - `exams/api.ts:107` `calculateNet`, shared `calculateExamNet`'in birebir sarmalayıcısı
  - `LibraryScreen.sortBooks` ↔ `bookList.ts`
  - AsyncStorage tercih deseni üç kez yazılmış (library, sports, exams)
  - `["auth","me"]` sorgu anahtarı elle iki yerde yazılmış

**Mimari:**
- O. Özellikler birbirinin iç dosyalarını import ediyor (07 §2'ye aykırı). Döngüsel bağımlılık var: plan ⇄ exams/library/sports/language.
  - `PlanLogSheet.tsx`, kayıt formlarını import ediyor.
  - Kayıt formları (`TopicLogForm.tsx:13`, `ProgressForm.tsx:12`, …) da `plan/planKinds`'ı import ediyor.
  - Diğer örnekler: `DayFeed.tsx:4-5`, `activity/api.ts:13` → `sports/sportsStats`, `modules/shared.ts:4` → `dashboard`.
  - Öneri: `PlanPrefill` tipini, `DISTANCE_BRANCHES` ve `formatKm`'yi shared'a taşıyın. `DayFeed`, `BlockRow` ve `ActivityRow`'u `src/components/day-feed/` altına alın. Sorgu anahtarlarını `src/api/queryKeys.ts`'te toplayın. Her alan public bir `index.ts` açsın.
- O. Platformdan bağımsız mantık hâlâ mobilde duruyor; `packages/shared` + Vitest'e taşınmalı: `readingStats`, `bookList`, `sportsStats`, `practice`, `prayerStats`, `estimateFinish`, bütçe toplamı/dağılımı, `subjectStats`.
- O. ~200 satır sınırını aşan dosyalar:
  - `LibraryScreen` 707
  - `PlanForm` 534, `MockExamScreen` 527, `planStore` 510
  - `SportsScreen` 415, `OverviewTab` 375, `planSync` 356
  - `ExamsScreen` 314, `LanguageScreen` 305, `AnalysisTab` 302
  - `SportsWeek` 296, `TopicLogForm` 294, `TopicsTab` 276, `BudgetScreen` 273, `QuranSection` 269
  - `PlanScreen` 259, `TodayScreen` 227
- D. Test boşlukları: `planSync`, `focusTimerStore`, `FocusSession`, `BudgetScreen`, `AccountCard`/`ProfileScreen`, `PasswordResetForm`. UI primitive'lerinin çoğu için a11y rol testi de yok.

---

## 6. Eklenmesi önerilen özellikler

Sprint planına göre önce gelenler:
1. **F3 iki modlu "+"** (Yaptım / Planla + son kayıt çipleri). S2 hedefi olan "yakalama ≤10 sn"nin kayıt tarafındaki karşılığı.
2. **F4 Güne başla / Günü kapat**, ruh hali, yarına taşı ve "Günlük" sekmesi. S5-3 ile örtüşüyor; beta hipotezi 2'nin ölçümü buna bağlı.
3. **Eşitleme durumu göstergesi.** Profil ve Plan'da "Çevrimdışı · 3 değişiklik bekliyor" + "Şimdi eşitle" (S3-4 kabul kriteri).
4. **Odak seansı bitiş bildirimi.** Priming ekranıyla, yalnızca kullanıcı ilk zamanlayıcıyı kurduğunda izin istenir (S4-5 / S5-1).
5. **Verilerim:** dışa aktarma + hesap silme (S6-3, Play zorunluluğu).
6. **Hedefler / alışkanlıklar (S4).** `habit-consistency.ts` hazır duruyor. Tekrarlayan planlar için konuşulan "haftada X kez" esnek sıklık bu altyapıyla birleştirilebilir.

Alan bazında:
- **Kitap:** detay sayfası (ara ver / sil / yeniden oku / not ve puan), "Bu yıl N kitap" kartı (`finishedInYear` hazır).
- **Spor:** geçmiş seansı düzenleme, programın sunucuya taşınması.
- **Dil:** haftalık dakika hedefi + hafta grafiği (ortak bileşenle).
- **Bütçe:** kayıt düzenleme, geçmiş tarihe kayıt, kategori başına aylık limit.
- **Sınav:** denemeyi silme/düzenleme (backend `DELETE` gerekli).
- **Alanlar:** karolarda bugünkü süre/ilerleme rozeti. Aktivite satırından ilgili kaydın ayrıntısına derin bağlantı.
- **Plan:** "Günü kopyala", satır meta bilgisinde `formatRecurrence` özeti, WeekStrip'te tamamlanan/planlanan oranı.

Tekrarlayan planlar için daha önce konuşulan sonraki adımlar burada yalnızca anılıyor: yönetim ekranı, "haftada X kez" esnek hedef, uzun süre atlanan tekrarlar için nazik hatırlatma.

---

## 7. Önceliklendirilmiş yol haritası

### A. Hemen: commit öncesi, şu anki tekrarlayan plan işiyle birlikte (≈0,5–1 gün)
1. Bölme ve bitirmede istemci ile sunucunun aynı blok kimliğini kullanması + bölme/409 testi (§1 #1).
2. `BlockEditorSheet` boş `dateKey` isteği (`useDayPlan(null)`).
3. Seri düzenleme ve `removeFrom`'da tamamlanmış örneği koruma (§3.1).
4. "Sayıyla" hint metni ve geçersiz bitişte özetin gizlenmesi.

### B. Hızlı kazanımlar (≈2–4 gün, her biri küçük PR)
1. `planSync`: `applyMergedDay` false yolu, 4xx'te ölü kuyruk, önce kuyruğa yazma, `generation` kontrolü + `planSync.test.ts`.
2. `IslamScreen` çiplerini veri gelene kadar kapatma.
3. Odak kartında "bitti" halinin korunması + `announceForAccessibility`.
4. `fetchWithTimeout`, retry politikası (4xx'te tekrar yok), üretim ağ hata metni, `SecureStore` yazma sırası, 401 yarışı.
5. Eksik `onError`'lar ve satır bazlı `busy`. Yanıltıcı boş durumların (SportsWeek, Budget, Exams, Islam TodayCard, AccountCard) hata dalına çevrilmesi.
6. `occurredAt` için `sessionDate` kullanımı. Aşağı çekip yenilemede planın da yenilenmesi. Bugün'deki "Çalışma" sayısının `feed.summary`'den alınması.
7. Ölü kodun silinmesi: `CompactCounter`, kullanılmayan export'lar, `apps/mobile/apps/mobile/node_modules`. Shared barrel temizliği.
8. a11y küçükleri: `BlockRow` etiketi, `minimumFontScale`, 48dp altı hücreler, `BookCover` 9sp, kontrast testine eksik çiftler.
9. Bugün boş durumuna CTA eklenmesi, "Yarını planla" → yarın.

### C. Orta işler (≈1–2 hafta)
1. **S1-5 gerçekten bitirilsin:** persister + NetInfo `onlineManager` + global çevrimdışı bandı + `QueryState`'in hata türüne göre ayrışması ve iskeletler. 05 belgesindeki not düzeltilsin.
2. **S1-7 Sentry** + `ErrorBoundary` + PII maskeleme. `expo-splash-screen`. `expo-updates` / `runtimeVersion`.
3. Tüm yıkıcı eylemlerde `UndoToast` ile geri alma (Bugün, Plan, Bütçe, Spor programı).
4. ESLint kuralları: `StyleSheet.create`, hex ve küçük font yasağı + a11y eklentisi. Ardından ihlallerin temizlenmesi (`moduleCatalog` renkleri token'a).
5. Ortak bileşenler: `WeekBarChart`, `Stepper` çekirdeği, `DateQuickPicker` / `DurationField` / `NoteField`. Tek bir "hafta" tanımı.
6. Saat dilimi ve modül tercihlerinin sunucuyla eşitlenmesi. Spor programının tekrarlayan plan altyapısına taşınması.
7. Plan ekranında gün akışı durumlarının ve `PlanLogSheet`'in kullanılması. Eşitleme durumu rozeti.

### D. Büyük işler (sprint ölçeği)
1. **S1-4 api-client çekirdeği:** mobil `client.ts`'in ince bir adaptöre inmesi. Hata eşleme ve 401 mantığı çekirdeğe taşınır.
2. **Mimari düzen:** özellikler arası import'ların kaldırılması (`components/day-feed`, `queryKeys.ts`, alan `index.ts`'leri). Saf mantığın `packages/shared`'a taşınması. 200+ satırlık dosyaların bölünmesi (önce `LibraryScreen`, `PlanForm`, `MockExamScreen`).
3. **F3 iki modlu "+"**, ardından **F4 gün ritüelleri + Günlük sekmesi** (`logicalDayKey` ile birlikte).
4. **Alan CRUD eksikleri:** kitap detay/sil/yeniden oku, kayıt düzenleme (spor, dil, kitap, bütçe), deneme silme (backend gerekli).
5. **S6-3:** veri dışa aktarma + hesap silme + `betaEndsAt` / `minSupportedVersion`. **S4:** hedefler, alışkanlıklar ve hatırlatmalar (bildirim izni priming'i ve odak bitiş bildirimi bununla birlikte).
6. **S3 SQLite + outbox:** mevcut AsyncStorage `planSync` deneyiminden çıkan dersler (ölü kuyruk, backoff, `generation`) bu tasarıma girdi olur.
