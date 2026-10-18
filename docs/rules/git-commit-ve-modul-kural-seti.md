# Git Commit ve Modül Bazlı Çalışma Kural Seti

*Conventional Commits 1.0.0 + SemVer tabanlı · web + api + mobile · modüler monolit · Sürüm 1.0 · 18 Ekim 2026*

## 0. Kullanım ve temel ilkeler

Bu doküman, commit mesajlarının hem insan hem makine tarafından aynı şekilde okunabilmesi için bir kural setidir: doğru **tür** (`feat`, `fix`…), doğru **scope** (uygulama + modül) ve doğru **sürüm etkisi**. Her kuralın bir ID’si ve önemi (K = kritik, Y = yüksek, O = orta) vardır. Bir AI ajanına verilecekse repo köküne `CLAUDE.md` / `AGENTS.md` olarak eklenebilir. Backend refactor kural setiyle (ARC, DDD, SPG… ID’leri) birlikte çalışacak şekilde yazıldı.

**İlkeler:**

1. Bir commit = bir mantıksal değişiklik. Karışık değişiklik bölünür.
2. Her commit tek başına derlenir ve testleri geçer; geçmiş `git bisect` ile gezilebilir kalır.
3. Tür ve scope, changelog’u ve sürüm numarasını belirler; “kabaca doğru” yetmez.
4. Çalışma birimi modüldür: commit, branch, PR ve changelog modül sınırına göre kesilir (Bölüm 4). Deploy birimi ise uygulamadır.

Repo düzeni (tek repo mu, uygulama başına ayrı repo mu) bilinmediği için kurallar iki biçime de uyar: tek repoda scope `app/modül` biçimindedir; her uygulama ayrı repodaysa `app/` öneki düşürülür (`feat(orders): …`), geri kalan kurallar aynıdır.

## 1. Mesaj formatı (CMT)

```
<type>(<scope>)<!>: <subject>

<body: neden ve bağlam>

<footer: BREAKING CHANGE, Refs, Rule …>
```

| ID | Önem | Kural |
|---|---|---|
| CMT-01 | K | **Header biçimi.** `type(scope): subject`; `type` küçük harfli ve Bölüm 2’deki listeden biri. Breaking change’de `)` sonrasına `!` konur. |
| CMT-02 | Y | **Subject.** Emir kipinde, şimdiki zaman (`add`, `fix`, `remove`; `added`/`adds` değil), küçük harfle başlar, nokta ile bitmez. Header toplamı hedef olarak 72 karakteri geçmez. |
| CMT-03 | Y | **Subject “ne”yi söyler, “nasıl”ı değil.** `update`, `changes`, `fix bug`, `wip`, `misc` gibi içeriksiz ifadeler yasak. |
| CMT-04 | Y | **Body “neden”i anlatır.** Header’dan sonra boş satır; bağlam, etkilenen davranış, reddedilen alternatif; yaklaşık 72 sütunda kırılır. `fix` için kök neden ve nasıl doğrulandığı; `refactor` için davranışın değişmediği ve hangi testin bunu kanıtladığı yazılır. |
| CMT-05 | Y | **Footer.** `BREAKING CHANGE:`, `Refs: #123` / `Closes: #123`, `Reverts: <hash>`, `Co-authored-by:`; refactor kural setinden geliyorsa `Rule: SPG-02`. |
| CMT-06 | O | **Dil.** `type`, `scope` ve footer anahtarları her zaman İngilizce (araçlar bunları okur). Subject ve body tek bir dilde yazılır; öneri İngilizce, ekip Türkçe seçerse tüm geçmişte tutarlı olmalı. |
| CMT-07 | O | **Issue numarası header’da değil footer’da** (`Refs: #123`). |
| CMT-08 | O | **Emoji ve gitmoji yok.** Makine okunur format bozulur. |

## 2. Tür seçimi (TYP)

| Tür | Ne zaman | Sürüm etkisi |
|---|---|---|
| `feat` | Kullanıcının, API tüketicisinin veya başka bir modülün gözlemleyebileceği yeni yetenek | MINOR |
| `fix` | Yayınlanmış, yanlış çalışan davranışın düzeltilmesi (bug, crash, güvenlik açığı) | PATCH |
| `perf` | Davranış aynı, ölçülebilir hız veya bellek kazancı | PATCH (araç ayarına bağlı) |
| `refactor` | Davranış aynı, iç yapı değişir (yeniden adlandırma, metot çıkarma, ölü kod silme) | yok |
| `docs` | Yalnızca dokümantasyon (README, XML doc, ADR, OpenAPI açıklaması) | yok |
| `style` | Yalnızca kod biçimi (boşluk, using sırası, format aracı çıktısı) | yok |
| `test` | Mevcut koda test ekleme veya düzeltme | yok |
| `build` | Build sistemi ve bağımlılıklar (csproj, `Directory.*.props`, paketler, Dockerfile, bundler, gradle/Xcode ayarı) | yok |
| `ci` | CI/CD pipeline dosyaları | yok |
| `chore` | Üretim koduna dokunmayan bakım (`.gitignore`, `.editorconfig`, script, repo ayarı) | yok |
| `revert` | Önceki bir commit’i geri alma | geri alınanı izler |

**Karar ağacı (ilk eşleşen kazanır):**

1. Önceki bir commit’i geri alıyor mu? → `revert`
2. Yeni bir yetenek ekliyor mu (kullanıcı, API tüketicisi veya başka bir modül görebiliyor mu)? → `feat`
3. Yayınlanmış, yanlış çalışan bir davranışı düzeltiyor mu? → `fix`
4. Davranış aynı kalıp ölçülebilir hız/bellek kazandırıyor mu? → `perf`
5. Davranış aynı kalıp iç yapıyı mı değiştiriyor? → `refactor`
6. Yalnızca mevcut koda test mi ekliyor? → `test`
7. Yalnızca doküman mı? → `docs`
8. Yalnızca kod biçimi mi? → `style`
9. Build veya bağımlılık mı? → `build`. Pipeline mı? → `ci`
10. Hiçbiri → `chore`

| ID | Önem | Kural |
|---|---|---|
| TYP-01 | K | **Bir commit tek türdür.** Karar ağacında iki farklı türe giriyorsa commit bölünür. |
| TYP-02 | K | **Belirleyici soru: davranış değişti mi?** Gözlemlenebilir davranış değiştiyse `refactor`, `perf` veya `style` olamaz. |
| TYP-03 | Y | **Test ve doküman, ait olduğu commit’le gider.** Feat/fix’in testi ve dokümanı aynı commit’te; ayrı `test` commit’i yalnızca mevcut koda ek test içindir (ör. refactor öncesi karakterizasyon testi). |
| TYP-04 | Y | **`fix` yalnızca yayınlanmış davranış içindir.** Aynı PR’da yeni eklediğin kodun hatası `fix` olmaz; `git commit --fixup` + autosquash ile ilgili commit’e eritilir. |
| TYP-05 | Y | **`style` görsel stil değildir.** Web/mobil’de renk, layout, boşluk gibi kullanıcıya görünen değişiklikler `feat` veya `fix`’tir; `style` yalnızca kod biçimidir. |
| TYP-06 | O | **Emin değilsen:** kullanıcıya veya tüketiciye görünen bir etki var mı? Varsa `feat`/`fix`; yoksa `refactor`/`chore` ailesi. |

**Gri alanlar:**

| Durum | Tür | Not |
|---|---|---|
| Hata düzeltirken yanında refactor da yaptın | `refactor` + `fix` (2 commit) | Önce davranışsız refactor, sonra fix; bisect ve geri alma kolaylaşır |
| Hata düzeltmesi + regresyon testi | tek `fix` | Test aynı commit’te |
| Yeni özellik + testleri + OpenAPI açıklaması | tek `feat` | Test ve doküman ayrı commit olmaz |
| Web/mobil’de buton rengi, layout, boşluk değişimi | `feat` / `fix` | Kullanıcıya görünüyor; `style` değil |
| `dotnet format`, using sıralama, boşluk | `style` | Ayrı commit; blame-ignore listesine eklenir (GIT-03) |
| Kullanıcıya görünen metin veya çeviri değişimi | `feat` / `fix` | Yorum veya README yazım hatası ise `docs` |
| NuGet/npm bağımlılık güncellemesi | `build(deps)` | Güvenlik güncellemesiyse body’de CVE; kod uyarlaması gerekiyorsa aynı commit |
| Ücretli paketten ücretsize geçiş (PKG kuralları) | `refactor` | Davranış aynıysa; paket kaldırma aynı commit’te (derleme kırılmasın) |
| EF Core migration | İhtiyaç duyan `feat`/`fix` ile aynı commit | Yalnızca performans için indeks ise `perf` |
| API’ye geri uyumlu alan ekleme | `feat` | Alan silme veya zorunlu yapma → `feat!` |
| Ölü kod silme, yeniden adlandırma, metot çıkarma | `refactor` | Rename ayrı commit (MOD-07) |
| Dockerfile, csproj, bundler, gradle/Xcode ayarı | `build` | Pipeline dosyası ise `ci` |
| Feature flag ekleme | `feat` | Yalnızca konfig değerini açıp kapatma ise `chore` |
| Yeni modül iskeleti | `feat(api/<modül>)` | İlk repo commit’i: `chore: initial commit` |

## 3. Scope: üç uygulama ve modüller (SCP)

Scope, değişikliğin **hangi uygulamada ve hangi modülde** olduğunu söyler.

| Scope | Anlamı | Örnek |
|---|---|---|
| `api/<modül>` | Backend’de tek bir modül | `api/orders` |
| `api/shared`, `api/host` | BuildingBlocks / composition root | `refactor(api/host): split module registration` |
| `web/<modül>`, `mobile/<modül>` | İstemcide aynı modülün ekranları ve mantığı | `web/orders`, `mobile/orders` |
| `api`, `web`, `mobile` | Modüle ait olmayan uygulama geneli | `build(web): upgrade bundler` |
| `deps`, `ci`, `repo` | Çapraz kesen konular | `build(deps)`, `ci`, `chore(repo)` |

| Değişen yol (örnek; kendi yapınıza uyarlayın) | Scope |
|---|---|
| `src/Modules/Orders/**` | `api/orders` |
| `src/BuildingBlocks/**` | `api/shared` |
| `src/Host/**` | `api/host` |
| `web/src/modules/orders/**` | `web/orders` |
| `web/` içinde modül dışı (tema, router, ayar) | `web` |
| `mobile/` içinde `orders` modülü | `mobile/orders` |
| `Directory.Packages.props`, `package.json`, lock dosyaları | `deps` (`build(deps)`) |
| `.github/**`, `azure-pipelines.yml`, `.gitlab-ci.yml` | `ci` |
| Kökteki `.editorconfig`, script, repo ayarı | `repo` |

| ID | Önem | Kural |
|---|---|---|
| SCP-01 | K | **Kod türlerinde scope zorunlu.** `feat`, `fix`, `perf`, `refactor` için scope vardır; diğer türlerde isteğe bağlıdır. |
| SCP-02 | Y | **Modül adı üç uygulamada aynı.** Kebab-case, iş dilindeki ad (`orders`, `billing`); backend modül adı = web ve mobil klasör adı. Böylece scope her yerde aynı şeyi söyler. |
| SCP-03 | Y | **Scope, değişen dosya yollarından türetilir** (yukarıdaki tablo). Commit iki modüle dokunuyorsa bölünür (MOD-01). |
| SCP-04 | O | **Scope küçük harf ve kebab-case.** Sınıf veya dosya adı scope olmaz (`api/orders`, `OrderService` değil). |
| SCP-05 | Y | **Çok uygulamalı özellik: uygulama başına ayrı commit/PR.** Sıra api → web/mobil; hepsi aynı `Refs:` ile bağlanır. |

```
feat(api/orders): add cancel order endpoint
feat(web/orders): add cancel button to order detail
feat(mobile/orders): add cancel action to order detail
```

## 4. Modül bazlı çalışma (MOD)

**Kısa cevap: evet, iş modül bazlı kesilmeli.** Modüler monolitte modül; sahiplik, scope, inceleme ve changelog birimidir (ARC-02 sınırı commit geçmişine de yansır). Deploy birimi ise tektir: api bir bütün olarak yayınlanır. Yani **çalışma modül bazlı, sürüm ve deploy uygulama bazlı**.

**Günlük akış:**

1. İş (issue) tek uygulama × tek modül olacak şekilde kesilir; çok uygulamalı özellik alt işlere bölünür.
2. Branch açılır: `<type>/<app>-<modül>-<kısa-açıklama>` (ör. `feat/api-orders-cancel-order`).
3. Modüller arası sözleşme gerekiyorsa önce Contracts değişikliği yapılır (MOD-04).
4. Küçük ve yeşil commit’ler atılır; her biri Bölüm 1–3’e uyar.
5. PR açılır: tek uygulama × tek modül; CODEOWNERS modül sahibini otomatik ekler.
6. Squash merge yapılır; PR başlığı commit başlığıdır (GIT-09).

| ID | Önem | Kural |
|---|---|---|
| MOD-01 | K | **Bir commit tek modülün (ve onun Contracts’ının) içine dokunur.** İki modülün iç yapısına dokunan commit ARC-02 ihlali işaretidir: böl veya gerekçelendir. Gerçekten çapraz kesen işte (toplu rename, bağımlılık güncellemesi, format) modül scope’u yerine `api/shared`, `api` veya `repo` kullanılır. |
| MOD-02 | Y | **Branch ve PR tek modüldür.** Modül başına CODEOWNERS girişi; PR etiketi `module:orders`. Çok modüllü PR yalnızca çapraz kesen işlerde ve iki onayla açılır. |
| MOD-03 | Y | **Aynı modül adı üç uygulamada** (SCP-02): web ve mobil klasörleri backend modülleriyle aynı adı taşır; böylece bir modülün tüm geçmişi tek scope adıyla aranır. |
| MOD-04 | K | **Modüller arası sözleşme değişimi üç adımdır (expand → migrate → contract).** Her adım ayrı PR; kaldırma adımı yalnızca tüketici kalmadığı CI’da (derleme + mimari test) kanıtlandıktan sonra yapılır. |
| MOD-05 | Y | **Scope–yol doğrulaması otomatik.** commit-msg hook’u staged dosyaların modülünü scope ile karşılaştırır; uyuşmazlık veya birden çok modül hata verir (AUT-04). |
| MOD-06 | Y | **Yeni modül tek PR’da iskeletle başlar:** proje yapısı, `Add<Modül>Module` kaydı ve mimari test güncellemesi birlikte (`feat(api/<modül>): scaffold module`); özellikler sonraki PR’larda. |
| MOD-07 | Y | **Taşıma ve yeniden adlandırma ayrı commit’tir.** `git mv` ile tek `refactor` commit’i; içerik değişikliği karışmaz (git rename tespiti bozulmaz). |
| MOD-08 | O | **CI yol filtreli.** Yalnızca etkilenen modül ve bağımlıları build/test edilir; mimari testler her zaman çalışır. |
| MOD-09 | Y | **Sürüm uygulama başınadır, changelog modül başlıklıdır.** Modüllerin ayrı sürümü yoktur; changelog uygulama başına üretilir, tür altında scope (modül) ile gruplanır. |

**Modüller arası sözleşme örneği (MOD-04):**

```
# PR 1 (Orders): yeni sözleşme eklenir, eskisi [Obsolete] işaretlenir
feat(api/orders): add OrderSummary contract

# PR 2 (Billing): tüketici yeni sözleşmeye geçer
refactor(api/billing): consume OrderSummary contract

# PR 3 (Orders): tüketici kalmadı, eski sözleşme kaldırılır
refactor(api/orders): remove obsolete OrderDto contract
```

## 5. Breaking change ve sürümleme (BRK)

| ID | Önem | Kural |
|---|---|---|
| BRK-01 | K | **Breaking change işaretlenir:** header’da `!` **ve** footer’da `BREAKING CHANGE: <ne bozuldu, nasıl geçilir>`; ikisi birlikte yazılır. |
| BRK-02 | K | **Breaking sayılanlar.** API: route, HTTP metodu, istek/yanıt şeması (alan silme, yeniden adlandırma, tip değişimi, zorunlu alan ekleme), durum kodu, kimlik/yetki gereksinimi, hata sözleşmesi. Modüller arası: Contracts içindeki public tip/imza ve tüketicisi olan integration event şeması. Mobil: desteklenen minimum sürümün yükselmesi, yerel depolama şemasında geri dönüşsüz değişiklik. Veri: eski sürümle çalışmayan migration. |
| BRK-03 | K | **Mobil istemci kuralı.** Mobil uygulamalar mağaza sürecinden geçer ve eski sürümler sahada kalır. API breaking change’i yeni API sürümü veya expand-contract ile yapılır; eski mobil sürümlerin çalıştığı pencere içinde eski davranış kaldırılmaz. Kaldırma commit’i `!` taşır ve minimum desteklenen sürüm politikasını anar. Yeni API özelliğini tüketen mobil feature flag arkasında yayınlanır. |
| BRK-04 | Y | **Sürüm etkisi (hedef uygulama için):** `feat` → MINOR, `fix`/`perf` → PATCH, `!` → MAJOR. Modüler monolit tek deploy birimi olduğundan api’nin tek sürümü vardır. |
| BRK-05 | Y | **Etiketler.** Tek repoda `api/v1.4.0`, `web/v2.1.0`, `mobile/v1.9.0`; ayrı repoda `v1.4.0`. Mobil için mağaza build numarası CI’dan, kullanıcıya görünen sürüm release aracından gelir. |
| BRK-06 | Y | **Geri alma.** `git revert` ile atılır, `revert:` türü kullanılır; breaking change geri alınıyorsa sürüm etkisi ayrıca değerlendirilir. |

## 6. Atomik commit, branch, PR ve birleştirme (GIT)

| ID | Önem | Kural |
|---|---|---|
| GIT-01 | K | **Her commit derlenir ve testleri geçer.** Kırık ara commit bırakılmaz; bu yüzden bir değişikliğin derleme için gereken tüm parçaları aynı commit’te olur. |
| GIT-02 | Y | **Davranış ve yapı karışmaz.** Refactor ile feat/fix aynı commit’te olmaz (backend refactor protokolü adım 4). |
| GIT-03 | Y | **Biçim ve rename toplu değişiklikleri ayrı commit’tir** ve `.git-blame-ignore-revs` dosyasına eklenir. |
| GIT-04 | K | **Sır, üretilmiş dosya ve büyük binary commit edilmez** (SEC-01). Lock dosyaları bağımlılık commit’iyle birlikte gider. |
| GIT-05 | Y | **WIP ve fixup commit’leri main’e girmez.** PR birleşmeden önce `--fixup` + autosquash ile temizlenir; `wip`, `update`, `fix typo` gibi mesajlar geçmişte kalmaz. |
| GIT-06 | Y | **Force push yalnızca kendi feature branch’ine ve `--force-with-lease` ile.** main ve release branch’lerine asla. |
| GIT-07 | O | **Boyut sezgisi.** Üretilmiş ve lock dosyaları hariç yaklaşık 400 satırı aşan commit bölünmeye aday kabul edilir. |
| GIT-08 | O | **Branch adı:** `<type>/<app>-<modül>-<kısa-açıklama>`, kebab-case (ör. `fix/mobile-auth-token-refresh`). |
| GIT-09 | Y | **Birleştirme.** main korumalıdır; squash merge kullanılır; PR başlığı Conventional Commit header’ı, PR açıklaması body ve footer’dır. Bu yüzden PR tek mantıksal değişiklik, tek uygulama ve tek modül olmalıdır. |
| GIT-10 | O | **Hotfix.** Yayınlanan etiketten hotfix branch’i açılır; `fix` commit’i main’e de cherry-pick edilir, mesaj aynen korunur. |

## 7. Otomasyon ve denetim (AUT)

| ID | Önem | Kural |
|---|---|---|
| AUT-01 | Y | **commitlint** `@commitlint/config-conventional` üzerine proje kurallarıyla yapılandırılır (aşağıdaki örnek). |
| AUT-02 | Y | **commit-msg hook’u** (husky veya lefthook) her commit’te commitlint çalıştırır. Node kullanmayan bir .NET reposu için Node gerektirmeyen araçlar (ör. cocogitto, convco) da düşünülebilir. |
| AUT-03 | K | **CI son kapıdır.** Hook `--no-verify` ile atlanabilir; bu yüzden CI, PR’daki tüm commit’leri ve PR başlığını lint eder; platformunuzun (GitHub, GitLab, Azure DevOps) PR başlığı denetimi veya branch policy’si kullanılır. |
| AUT-04 | Y | **Scope–yol doğrulaması.** Hook, staged dosyalardan modül çıkarır; birden çok modül veya scope ile uyuşmazlık varsa reddeder (aşağıdaki özet). |
| AUT-05 | Y | **CODEOWNERS** modül klasörü başına sahibi tanımlar; PR’lar sahibine otomatik atanır. |
| AUT-06 | Y | **Sürüm otomasyonu.** release-please veya semantic-release ile changelog, etiket ve sürüm commit’i (`chore(release)`) otomatik üretilir; tek repoda uygulama başına ayrı yapılandırma. |
| AUT-07 | O | **Bağımlılık botları** (Dependabot, Renovate) commit önekini `build(deps)` olarak ayarlar. |
| AUT-08 | Y | **Lisans.** Bu araçlar açık kaynaktır; yine de lisans ve ücret modeli PKG-01 ile doğrulanır ve CI’daki lisans taramasına dahil edilir. |

```js
// commitlint.config.mjs
const CODE_TYPES = ['feat', 'fix', 'perf', 'refactor'];
const SCOPE_RE = /^(api|web|mobile)(\/[a-z][a-z0-9-]*)?$|^(deps|ci|repo)$/;

export default {
  extends: ['@commitlint/config-conventional'],
  plugins: [
    {
      rules: {
        'scope-required-for-code': ({ type, scope }) => [
          !CODE_TYPES.includes(type) || Boolean(scope),
          `${type} commit'i scope ister: <app>/<modül> (örn. api/orders)`,
        ],
        'scope-format': ({ scope }) => [
          !scope || SCOPE_RE.test(scope),
          'scope: api|web|mobile, <app>/<modül> veya deps|ci|repo olmalı',
        ],
      },
    },
  ],
  rules: {
    'scope-required-for-code': [2, 'always'],
    'scope-format': [2, 'always'],
    'scope-case': [0], // biçimi scope-format denetliyor
  },
};
```

```yaml
# lefthook.yml
commit-msg:
  commands:
    commitlint:
      run: npx --no -- commitlint --edit {1}
```

```bash
# AUT-04 özeti: staged dosyalar kaç farklı modüle dokunuyor?
git diff --cached --name-only \
  | sed -n 's#^src/Modules/\([^/]*\)/.*#\1#p' | sort -u | wc -l
# 1'den büyükse commit reddedilir (MOD-01); web/mobil için aynı mantık kendi klasör yoluyla yazılır.
```

`config-conventional` varsayılanları zaten şunları denetler: tür listesi, subject’in büyük harfle başlamaması, nokta ile bitmemesi, header uzunluğunun 100 karakteri geçmemesi (hedef 72, CMT-02).

## 8. Backend refactor kural setiyle birlikte kullanım

| ID | Önem | Kural |
|---|---|---|
| INT-01 | Y | **Refactor protokolü commit sırasını belirler.** Önce karakterizasyon testi (`test(api/orders): add characterization tests for CreateOrder`), sonra her refactor türü ayrı `refactor(...)` commit’i; davranış değişikliği ayrı `feat`/`fix`. |
| INT-02 | O | **`Rule:` footer’ı.** Refactor kural setindeki bulguyu gideren commit’ler kural ID’sini footer’da taşır (`Rule: SPG-02`); changelog’da ve geçmişte arama kolaylaşır. |
| INT-03 | Y | **Paket değişimleri:** ücretli paketten geçiş davranışsızsa `refactor`, yalnızca sürüm güncellemesiyse `build(deps)` (PKG-10 çıkış planı body’de anılır). |
| INT-04 | Y | **Mimari testler (ARC-08) commit kapısıdır.** Modül sınırı ihlali veren commit birleşmez; ihlalin kendisi yeni bir commit’le “düzeltilmez”, ilgili commit’e eritilir. |
| INT-05 | O | **Ajan commit’leri.** Ajan tarafından üretilen commit’ler de aynı kurallara tabidir; ajan emin değilse bölmeyi tercih eder ve türü karar ağacına göre gerekçelendirir. |

## Ek A. Doğru örnekler

```
feat(api/orders): add cancel order endpoint

Customers can cancel an order until it is shipped. Cancelling raises
OrderCancelled, which Billing consumes to void the open invoice.

Refs: #123
```

```
fix(mobile/auth): refresh token before expiry on app resume

The access token was refreshed only after a 401, so the first request
after resume failed and the user saw the login screen. The token is now
refreshed on resume when it expires within 60 seconds.

Refs: #187
```

```
refactor(api/billing): extract invoice pricing into domain service

Behavior is unchanged; covered by the existing characterization tests.

Rule: SPG-02
```

```
feat(api/orders)!: return money as object in order responses

BREAKING CHANGE: `total` is now `{ amount, currency }` instead of a number.
Mobile clients older than 2.3.0 keep using /v1/orders; v1 stays until the
minimum supported mobile version reaches 2.3.0.
Refs: #201
```

```
build(deps): bump Microsoft.EntityFrameworkCore to x.y.z
```

```
revert: feat(api/orders): add cancel order endpoint

This reverts commit 3f9c2ab.
Reason: the cancel flow double-refunds paid orders.
```

## Ek B. Yanlış → doğru

| Yanlış | Sorun | Doğru |
|---|---|---|
| `fixed bug` | Tür ve scope yok, içeriksiz | `fix(api/orders): reject cancel for shipped orders` |
| `feat: Added new stuff.` | Büyük harf, geçmiş zaman, nokta, içeriksiz | `feat(web/orders): add order cancel button` |
| `style(web/orders): make button blue` | Görsel değişim `style` değildir | `fix(web/orders): use primary color for cancel button` |
| `feat(api): add cancel endpoint, fix pricing bug, format files` | Üç ayrı değişiklik | Üç commit: `feat`, `fix`, `style` |
| `refactor(api/orders): extract handler` (davranış da değişti) | Refactor davranış değiştirmez | Yapı ve davranış ayrı commit’ler |
| `feat(api/orders,billing): …` | İki modül tek commit’te | Ayrı commit/PR (MOD-01, MOD-04) |
| `update`, `wip` | İçeriksiz | PR birleşmeden önce `--fixup` ile erit |

## Ek C. Ajan başlangıç talimatı

> Commit atmadan önce bu kural setindeki karar ağacını (Bölüm 2) uygula: değişikliği tek mantıksal birime böl, türü “davranış değişti mi?” sorusuyla seç, scope’u değişen dosya yollarından türet (Bölüm 3). Bir commit iki modüle veya iki uygulamaya dokunuyorsa böl. Her commit derlenmeli ve testleri geçmeli. Breaking change’de `!` ve `BREAKING CHANGE:` footer’ını birlikte yaz; mobil istemcileri etkileyen API değişikliklerinde BRK-03’ü uygula. Emin olmadığın tür veya scope için kullanıcıya tek bir soru sor, tahminle commit atma.
