# API ve HTTP standardı

_`apps/api` HTTP uçları ve tek tüketicisi `apps/mobile` · API sözleşmesinin tek kaynağı_

Sözleşme = route + HTTP metodu + istek/yanıt şeması + durum kodları + kimlik/yetki gereksinimi + hata biçimi. Mevcut sözleşmede [git.md](git.md) BRK-02'de sayılan değişiklikler kırıcıdır: açık onay ister (`needs-approval`) ve §7'deki sürümleme kuralına uyar. Geriye uyumlu ekleme (yeni uç, yeni isteğe bağlı alan) kırıcı değildir ve onay gerektirmez; PR açıklamasında belirtilir. Mevcut uçlardaki sapmalar backlog'dadır (#104, #105, #106); yeni uçlar bu standarda baştan uyar.

## 1. Kaynak ve route

| ID | Önem | Kural |
|---|---|---|
| API-09 | Y | Route `api/v1/<kaynak>`; kaynak adı kebab-case ve çoğul isimdir (`api/v1/recurring-plans`, `api/v1/books/{id}/sessions/{sessionId}`). Fiil route'a yazılmaz; gerekirse alt kaynak kullanılır. |
| API-10 | O | Query parametreleri camelCase (`?date=2026-10-20&examType=lgs`). Route sabiti controller'da `[Route("api/v1/…")]`, minimal API'de `MapGroup` ile tek yerde. |

## 2. Metot ve durum kodları

| İşlem | Metot | Başarı | Not |
|---|---|---|---|
| Okuma | GET | 200 | Liste boşsa 200 + boş dizi |
| Oluşturma | POST | 201 + `Location` + gövde | İstemci kimliğiyle tekrar gönderimde aynı kayıt döner (API-15) |
| Tam güncelleme | PUT | 200 + gövde | |
| Kısmi güncelleme | PATCH | 200 + gövde | Yalnız gönderilen alanlar değişir |
| Silme | DELETE | 204 | Olmayan kayıt için 404 |

| Durum | Ne zaman |
|---|---|
| 400 | Doğrulama hatası (`errors` alanlı ProblemDetails) veya domain kuralı ihlali |
| 401 | Kimlik doğrulanmamış veya token geçersiz |
| 403 | Kimlik doğrulanmış ama rol yetmiyor (ör. yönetici ucu) |
| 404 | Kayıt yok **veya başka kullanıcıya ait** (varlığı açığa vurulmaz) |
| 409 | Sürüm çakışması veya benzersizlik ihlali |
| 429 | Hız sınırı aşıldı |
| 500 | Beklenmeyen hata (ayrıntı yalnız logda) |
| 504 | İstek zaman aşımı (varsayılan 30 sn) |

| ID | Önem | Kural |
|---|---|---|
| API-05 | Y | Yukarıdaki tablo uygulanır: oluşturma 201 + doğru `Location`, silme 204. Mevcut 200 + mesaj dönen uçlar #104 ile düzelir. |

## 3. Gövde biçimi

| ID | Önem | Kural |
|---|---|---|
| API-07 | Y | İstek ve yanıt DTO/record'dur; entity bağlanmaz ve döndürülmez; mass-assignment yok; `required` ve nullability anlamlıdır. |
| API-11 | Y | JSON `System.Text.Json`, camelCase; enum'lar camelCase string (`JsonStringEnumConverter`). Boş alan `null` olarak gelir. |
| API-12 | Y | **Yanıt zarfı.** Kaynak uçları `{ "data": … }` döndürür; liste `{ "data": [ … ] }`, sayfalı liste `{ "data": [ … ], "nextCursor": "…" \| null }`. Belgelenmiş istisna: `/api/v1/auth/*` uçları zarfsız döner. |

## 4. Hata sözleşmesi

| ID | Önem | Kural |
|---|---|---|
| API-02 | Y | Hata yanıtı RFC 9457 ProblemDetails'tır (`application/problem+json`): `type`, `title`, `status`, `detail`, `traceId`; hata bir use case veya exception eşlemesinden geldiğinde ayrıca `code` ve `params` (API-20). Doğrulamada `errors: { alan: [mesajlar] }`. `title`/`detail` varsayılan dilde (Türkçe) ve kullanıcıya gösterilebilir; dil `Accept-Language` ile seçilir (API-20). Stack trace ve iç mesaj dönmez. |
| API-20 | Y | **Hata kodu ve istemci çevirisi.** `code` kararlı ve makine tarafından okunur; modül hatalarında biçimi `{Modül}.{Varlık}.{Sebep}` (`Books.Book.NotFound`), modül dışı ortak kodlarda `{Alan}.{Sebep}` (`Common.NotFound`, `Auth.Forbidden`, `Server.Unexpected`). Yayınlanan kod yeniden adlandırılmaz veya başka anlamda kullanılmaz. Parametreli hatalar `params` taşır ve kullanıcı metnini istemci kendi kataloğundan `code` + `params` ile üretir; her kodun katalogda karşılığı olur. Sunucu metni (`title`/`detail`) tek katalogdan (`Resources/ProblemMessages.resx`, `ProblemMessages.en.resx`) gelir ve `Accept-Language` ile seçilir: desteklenen diller `tr` (varsayılan) ve `en`, desteklenmeyen dil Türkçeye düşer. Metin yalnız eski istemciler ve katalogda karşılığı olmayan kodlar için yedektir. Durum kodu `ErrorType`'tan türetilir; 429 için `TooManyRequests` vardır. `code`'u hata use case veya exception eşlemesi ekler; framework'ün ürettiği yanıtlarda (eşleşmeyen route, gövdesiz durum kodu) bulunmayabilir. İlk uygulamalar Books ve Auth modülleridir. |
| API-13 | Y | Exception → HTTP eşlemesi yalnız `ErrorHandling/GlobalExceptionHandler`'dadır; controller'da exception yakalanıp duruma çevrilmez. Yalnız açıkça eşlenen hata türleri 4xx'e eşlenir; `MissingUserIdentityException` 401, genel `UnauthorizedAccessException` ve framework'ün diğer eşlenmemiş exception'ları 500 + log olur (geçiş #106). Veritabanı unique ihlali Infrastructure'da `ConflictException`'a çevrilir ve 409 döner ([backend.md](backend.md) DATA-12). |
| API-01 | Y | HTTP girdisi modül Api'sindeki `Endpoints/<UseCase>/` request tipiyle karşılanır; request/response tipleri endpoint ile aynı klasörde yaşar. Request → command/query alan eşlemesi ilgili endpoint metodunun içinde doğrudan constructor/argument eşlemesiyle yapılır; API katmanında ayrı `<UseCase>Mapping` sınıfı/dosyası veya `ToCommand()` / `ToQuery()` extension metodu oluşturulmaz. HTTP enum'ları endpoint içinde use case tiplerine çevrilir; Application HTTP request/response tiplerini görmez. HTTP request validator'ı request ile aynı klasörde durur ve minimal API endpoint filter'ında çalışır; hata `GlobalExceptionHandler` üzerinden `ValidationProblemDetails`'e eşlenir (Application validation decorator'ı #373 ile geldiğinde use case doğrulaması ilgili command/query yanında yapılır; aynı kural gereksiz yere iki kez yazılmaz). Domain invariant'ları Domain'dedir. |

## 5. Tarih, kimlik ve eşzamanlılık

| ID | Önem | Kural |
|---|---|---|
| API-14 | Y | **Tarih biçimleri.** Anlık zaman ISO-8601 UTC (`2026-10-20T07:30:00Z`); takvim günü `yyyy-MM-dd`; günün saati `HH:mm`. Kullanıcının saat dilimi IANA kimliğidir ve gün sınırları onunla hesaplanır. İstemci, bir kaydın ait olduğu günü açıkça gönderir (mobilin 04:00 mantıksal günü istemci kuralıdır). |
| API-15 | Y | **Kimlikler** GUID'dir. Çevrimdışı oluşturulan kayıtlarda kimliği istemci üretir (UUID); aynı kimlikle tekrar gönderim yeni kayıt oluşturmaz (idempotent). `Idempotency-Key` başlığı yalnız istemci kimliği taşımayan işlemde ihtiyaç olursa eklenir. |
| API-16 | Y | **İyimser eşzamanlılık.** Aynı kaydı birden çok cihazın yazdığı kaynaklarda istemci son bildiği `version`'ı `expectedVersion` ile gönderir; uyuşmazsa 409 ve istemci birleştirir (DailyTimeline deseni). |

## 6. Liste ve sayfalama

| ID | Önem | Kural |
|---|---|---|
| API-04 | Y | Yeni liste uçları cursor (keyset) sayfalıdır: `?limit=` (varsayılan 50, en çok 100) ve `?cursor=` (opak); yanıtta `nextCursor`. Sınırsız mevcut listeler parametresiz çağrıyı koruyarak genişletilir (#105). Tarih aralığı alan uçlarda azami aralık vardır. |

## 7. Sürümleme ve kırıcı değişiklik

| ID | Önem | Kural |
|---|---|---|
| API-03 | Y | Ana sürüm URL'dedir (`v1`). Kırıcı değişiklik önce expand → migrate → contract ile `v1` içinde yapılır; mümkün değilse yeni ana sürüm açılır. |
| API-17 | K | Sahadaki mobil sürümler eski sözleşmeyle çalışmayı sürdürür: alan kaldırma veya anlam değiştirme yalnız `minSupportedVersion` o alanı kullanmayan sürüme yükseldikten sonra yapılır ([git.md](git.md) BRK-03). |

## 8. Kimlik doğrulama, yetki ve koruma

| ID | Önem | Kural |
|---|---|---|
| API-18 | K | Varsayılan politika her uçta doğrulanmış kullanıcı ister (Bearer JWT). `[AllowAnonymous]` yalnız gerekçeli uçlarda: auth uçları, `/health/live` ve `/health/ready`, herkese açık uygulama yapılandırması. Yönetici uçları `[Authorize(Roles = …)]` ile, rol adı sabitten. |
| API-19 | K | Kullanıcıya ait kayıt principal'daki kimlikle filtrelenir; kullanıcı kimliği route, query veya gövdeden alınmaz ([security.md](security.md) SEC-02). |
| API-08 | O | Koruma katmanları: auth uçlarında hız sınırı (veri uçları için global limiter #109), istek gövdesi en çok 10 MiB, istek zaman aşımı 30 sn, güvenlik başlıkları, üretimde HTTPS + HSTS, `/health/live` ve `/health/ready`. Native istemci CORS kullanmaz; origin listesi yalnız yapılandırmadan gelir. |
| API-06 | Y | I/O yapan her uç ve handler `CancellationToken` alır ve aşağı geçirir. |

## 9. OpenAPI ve istemci tipleri

- Sunucu `Microsoft.AspNetCore.OpenApi` ile belge üretir; arayüz yalnız Development'ta açıktır.
- Karar: sözleşmenin tek kaynağı sunucudur. OpenAPI belgesi build sırasında üretilir ve TypeScript tipleri `packages/api-client`'a bundan üretilir (#114). O zamana kadar sözleşme tipleri `packages/api-client`'ta elle tutulur; mobil `src/api/client.ts` yeni yerel DTO tipi eklemez.

## 10. Mobil istemci tarafı

- Tek HTTP katmanı `apps/mobile/src/api/client.ts`'tir; ekranlar `fetch` çağırmaz, `features/<alan>/api.ts` içindeki TanStack Query tanımlarını kullanır.
- Her istek `src/api/fetchApi.ts` üzerinden gider, 15 sn zaman aşımına sahiptir (bağlantı ve gövde okuma birlikte) ve `Accept-Language` başlığını tek yerden ekler; ağ hatası ve zaman aşımında kullanıcıya Türkçe, eyleme dönük mesaj gösterilir. Aynı ağ ipucu yalnız geliştirmede görünür.
- Sorgular yalnız geçici hatada (yanıt yok, 408, 429, 5xx) bir kez yeniden denenir; zaman aşımı ve diğer 4xx hemen gösterilir. Mutasyonlar otomatik tekrarlanmaz.
- ProblemDetails gövdesi `readProblemMessage` ile okunur: mesaj önce `code`dan dil anahtarlı yerel katalogla (`src/api/errorMessages.ts`) üretilir; kod katalogda yoksa sunucunun `detail`/`title` alanına, o da yoksa genel mesaja düşülür. Doğrulama mesajları alanın altında gösterilir.
- 401'de tek bir token yenileme isteği paylaşılır; yenileme başarısızsa oturum kapanır ([../guides/auth.md](../guides/auth.md)).
- Çevrimdışı yazımlar outbox kuyruğundan istemci kimliğiyle gönderilir; 409 birleştirme akışına girer.
- Kuyruk kaydı, cihaz verisiyle aynı yazımda diske alınır; gönderim ancak bundan sonra başlar. Geçici hatada (yanıt yok, zaman aşımı, 408, 429, 5xx) üstel beklemeyle yeniden denenir: 5 sn'den başlar, en çok 5 dk. Açılış, öne gelme, oturum açma ve aşağı çekerek yenileme beklemeyi keser.
- Kalıcı 4xx'te işlem kuyruktan çıkar ama değişiklik cihazda korunur ve kullanıcıya bildirilir; kullanıcı yeniden gönderir ya da sunucudaki hale döner. Çıkışta kuyruk silinir, önceki oturumun yanıtları yok sayılır.
