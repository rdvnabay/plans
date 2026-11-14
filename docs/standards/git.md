# Git, commit ve PR standardı

_Conventional Commits 1.0.0 + SemVer · Araçlar: `commitlint.config.cjs`, `.husky/`_

Commit geçmişi hem insanın hem aracın aynı şekilde okuyabileceği biçimde tutulur: doğru **tür**, doğru **scope** (uygulama + modül) ve doğru **sürüm etkisi**. Her kuralın bir ID'si ve önemi vardır (K kritik, Y yüksek, O orta). Bu doküman kuralları tanımlar; günlük akış [process.md](../process.md)'dedir.

İlkeler:

1. Bir commit bir mantıksal değişikliktir; karışık değişiklik bölünür.
2. Her commit tek başına derlenir ve kendi alanının kalite kapısından geçer; geçmiş `git bisect` ile gezilebilir kalır.
3. Tür ve scope changelog'u ve sürüm numarasını belirler; "kabaca doğru" yetmez.
4. Çalışma birimi modüldür (commit, dal, PR); deploy birimi uygulamadır.

## 1. Mesaj formatı (CMT)

```
<type>(<scope>)<!>: <subject>

<body: neden ve bağlam>

<footer: BREAKING CHANGE, Refs, Rule …>
```

| ID | Önem | Kural |
|---|---|---|
| CMT-01 | K | Header `type(scope): subject`; tür Bölüm 2'deki listeden ve küçük harf. Kırıcı değişiklikte `)` sonrasına `!` konur. |
| CMT-02 | Y | Subject emir kipinde (`add`, `fix`, `remove`), küçük harfle başlar, nokta ile bitmez. Header hedefi 72 karakter (araç sınırı 100). |
| CMT-03 | Y | Subject "ne"yi söyler. `update`, `changes`, `fix bug`, `wip`, `misc` gibi içeriksiz ifadeler yasak. |
| CMT-04 | Y | Body "neden"i anlatır ve yaklaşık 72 sütunda kırılır. `fix` için kök neden ve nasıl doğrulandığı; `refactor` için davranışın değişmediği ve nasıl doğrulandığı yazılır. |
| CMT-05 | Y | Footer: `BREAKING CHANGE:`, `Refs: #123`, `Reverts: <hash>`; bir kural bulgusunu gideriyorsa `Rule: SPG-02`. Issue'yu kapatma PR açıklamasında yapılır (`Closes #123`). |
| CMT-06 | O | Commit mesajı İngilizcedir (tür, scope, subject, body, footer). |
| CMT-07 | O | Issue numarası header'da değil footer'da. |
| CMT-08 | O | Emoji ve gitmoji yok. |

## 2. Tür (TYP)

| Tür | Ne zaman | Sürüm etkisi |
|---|---|---|
| `feat` | Kullanıcının, API tüketicisinin veya başka bir modülün gözlemleyebileceği yeni yetenek | MINOR |
| `fix` | Yayınlanmış ve yanlış çalışan davranışın düzeltilmesi (hata, çökme, güvenlik açığı) | PATCH |
| `perf` | Davranış aynı; ölçülebilir hız veya bellek kazancı | PATCH |
| `refactor` | Davranış aynı; iç yapı değişir (yeniden adlandırma, metot çıkarma, ölü kod silme) | yok |
| `docs` | Yalnızca doküman (README, ADR, standartlar, kod yorumu) | yok |
| `style` | Yalnızca kod biçimi (boşluk, using sırası, format aracı çıktısı) | yok |
| `test` | Mevcut teste düzeltme (yeni test yazılmaz, [process.md](../process.md)) | yok |
| `build` | Build sistemi ve bağımlılıklar (csproj, `Directory.*.props`, paketler, Dockerfile, Expo/EAS ayarı) | yok |
| `ci` | CI/CD ve GitHub dosyaları (`.github/**`) | yok |
| `chore` | Üretim koduna dokunmayan bakım (`.gitignore`, `.editorconfig`, script, repo ayarı, `.claude/`) | yok |
| `revert` | Önceki bir commit'i geri alma | geri alınanı izler |

**Karar ağacı (ilk eşleşen kazanır):** 1) Geri alma mı? → `revert` · 2) Gözlemlenebilir yeni yetenek mi? → `feat` · 3) Yayınlanmış yanlış davranışı mı düzeltiyor? → `fix` · 4) Davranış aynı, ölçülebilir hız/bellek kazancı mı? → `perf` · 5) Davranış aynı, iç yapı mı değişiyor? → `refactor` · 6) Yalnız mevcut test mi? → `test` · 7) Yalnız doküman mı? → `docs` · 8) Yalnız biçim mi? → `style` · 9) Build/bağımlılık mı? → `build`; pipeline mı? → `ci` · 10) Hiçbiri → `chore`.

| ID | Önem | Kural |
|---|---|---|
| TYP-01 | K | Bir commit tek türdür; iki türe giriyorsa bölünür. |
| TYP-02 | K | Belirleyici soru "davranış değişti mi?" Gözlemlenebilir davranış değiştiyse `refactor`, `perf` veya `style` olamaz. |
| TYP-03 | Y | Doküman, ait olduğu değişiklikle aynı commit'te gider (feat/fix'in doküman güncellemesi ayrı `docs` commit'i değildir). |
| TYP-04 | Y | `fix` yalnız yayınlanmış davranış içindir. Aynı PR'da yeni eklenen kodun hatası `git commit --fixup` ile ilgili commit'e eritilir. |
| TYP-05 | Y | `style` görsel stil değildir: mobilde renk, yerleşim, boşluk ve metin gibi kullanıcıya görünen değişiklikler `feat` veya `fix`'tir. |
| TYP-06 | O | Emin değilsen: kullanıcıya veya tüketiciye görünen bir etki var mı? Varsa `feat`/`fix`, yoksa `refactor`/`chore` ailesi. |

**Gri alanlar:**

| Durum | Tür |
|---|---|
| Hata düzeltirken refactor da yapıldı | önce `refactor`, sonra `fix` (2 commit) |
| `dotnet format`, Prettier çıktısı, using sırası | `style`, ayrı commit, `.git-blame-ignore-revs`'e eklenir |
| NuGet/npm güncellemesi | `build(deps)`; güvenlik güncellemesiyse body'de CVE |
| Ücretli paketten ücretsize geçiş, davranış aynı | `refactor` |
| EF Core migration | ihtiyaç duyan `feat`/`fix` ile aynı commit; yalnız performans indeksi ise `perf` |
| API'ye geriye uyumlu alan ekleme | `feat`; alan silme veya zorunlu yapma `feat!` |
| Yeni modül iskeleti | `feat(api/<modül>): scaffold module` |
| Feature flag değerini açma/kapatma | `chore` |

## 3. Scope (SCP)

Scope, değişikliğin **hangi uygulamada ve hangi modülde** olduğunu söyler ve değişen yoldan türetilir. Geçerli scope listesinin tek kaynağı `commitlint.config.cjs`'tir (`APPS`, `PACKAGES`, `CROSS_CUTTING`); yeni paket eklenince aynı PR'da oraya da eklenir.

| Değişen yol | Scope |
|---|---|
| `apps/api/Modules/<Modül>/<Modül>.*/**` | `api/<modül>` (kebab-case, ör. `api/recurring-plans`) |
| `apps/api/BuildingBlocks/**` | `api` (cross-cutting) |
| `apps/api/Host/**`, `apps/api/BuildingBlocks/**`, geçişte kalan eski projeler | `api` (cross-cutting) |
| `apps/mobile/src/features/<modül>/**` | `mobile/<modül>` |
| `apps/mobile/**` modül dışı | `mobile` |
| `packages/<paket>/**` | `shared`, `ui-tokens`, `api-client`, `typescript-config` |
| `package.json`/lock, `apps/api/Directory.Packages.props` (bağımlılık) | `deps` (`build(deps)`) |
| `.github/**` | `ci` |
| Kök ayar ve script'ler, `docs/`, `.claude/` | `repo` |

| ID | Önem | Kural |
|---|---|---|
| SCP-01 | K | `feat`, `fix`, `perf`, `refactor` için scope zorunludur. |
| SCP-02 | Y | Modül adı iki uygulamada aynıdır (kebab-case, iş dilindeki ad). Yeni modüllerde zorunlu; bugünkü farklar: mobil `library` = api `books`, mobil `plan` = api `daily-timeline` + `recurring-plans`; `today` ve `activity` birden çok api modülünü okur. |
| SCP-03 | Y | Scope değişen yoldan türetilir; commit iki modüle dokunuyorsa bölünür (MOD-01). |
| SCP-04 | O | Scope küçük harf ve kebab-case; sınıf veya dosya adı scope olmaz. |
| SCP-05 | Y | Çok uygulamalı özellikte uygulama başına ayrı commit ve PR; sıra api → shared → mobile, hepsi aynı `Refs:` ile bağlanır. |

## 4. Modül bazlı çalışma (MOD)

| ID | Önem | Kural |
|---|---|---|
| MOD-01 | K | Bir commit tek modülün (ve onun `Contracts/`'ının) içine dokunur. Gerçekten çapraz kesen işte (toplu rename, bağımlılık güncellemesi, format) modülsüz scope kullanılır (`api`, `mobile`, `repo`). |
| MOD-04 | K | Modüller arası sözleşme değişimi üç adımdır: expand → migrate → contract. Her adım ayrı PR; kaldırma adımı yalnız tüketici kalmadığı derlemeyle kanıtlanınca. |
| MOD-05 | Y | Scope–yol uyumu `commit-msg` hook’unda staged dosyaların uygulama ve modülünü scope ile karşılaştırarak denetlenir. |
| MOD-06 | Y | Yeni modül tek PR'da iskeletle başlar (klasörler ve DI kaydı); özellikler sonraki PR'larda. |
| MOD-07 | Y | Taşıma ve yeniden adlandırma ayrı commit'tir: `git mv` ile tek `refactor` (doküman için `docs`) commit'i, içerik değişikliği karışmaz. |
| MOD-08 | O | GitHub Actions otomasyonu kapalıdır; PR’larda workflow çalıştırılmaz. |
| MOD-09 | Y | Sürüm uygulama başınadır; changelog uygulama başına üretilir ve tür altında scope ile gruplanır. |

## 5. Kırıcı değişiklik ve sürüm (BRK)

| ID | Önem | Kural |
|---|---|---|
| BRK-01 | K | Kırıcı değişiklikte header'da `!` **ve** footer'da `BREAKING CHANGE: <ne bozuldu, nasıl geçilir>` birlikte yazılır. |
| BRK-02 | K | Kırıcı sayılanlar — API: route, HTTP metodu, istek/yanıt şeması (alan silme, yeniden adlandırma, tip değişimi, zorunlu alan ekleme), durum kodu, kimlik/yetki gereksinimi, hata sözleşmesi. Modüller arası: `Contracts/` içindeki public tip/imza. Mobil: desteklenen minimum sürümün yükselmesi, yerel depolama şemasında geri dönüşsüz değişiklik. Veri: eski sürümle çalışmayan migration. |
| BRK-03 | K | Mobil sürümler sahada kalır. API kırıcı değişikliği expand-contract ile yapılır; eski mobil sürümlerin çalıştığı pencerede eski davranış kaldırılmaz. Kaldırma commit'i `!` taşır ve `minSupportedVersion` yükseltmesini anar ([api-http.md](api-http.md)). |
| BRK-04 | Y | Sürüm etkisi: `feat` → MINOR, `fix`/`perf` → PATCH, `!` → MAJOR; 1.0 öncesinde kırıcı değişiklik MINOR artırır. |
| BRK-05 | Y | Etiketler uygulama başınadır: `api-v<semver>`, `mobile-v<semver>`. Mobilde kullanıcıya görünen sürüm `app.json`'daki `expo.version`'dır ve etiketle aynı tutulur; build numarası EAS'te otomatik artar. |
| BRK-06 | Y | Geri alma `git revert` ve `revert:` türüyle yapılır; kırıcı değişiklik geri alınıyorsa sürüm etkisi ayrıca değerlendirilir. |

## 6. Dal, PR ve birleştirme (GIT)

| ID | Önem | Kural |
|---|---|---|
| GIT-01 | K | Her commit derlenir ve kendi alanının kalite kapısından geçer ([process.md](../process.md)); bir değişikliğin derleme için gereken bütün parçaları aynı commit'tedir. |
| GIT-02 | Y | Davranış ve yapı karışmaz: refactor ile feat/fix aynı commit'te olmaz. |
| GIT-03 | Y | Biçim ve toplu rename değişiklikleri ayrı commit'tir ve `.git-blame-ignore-revs`'e eklenir. |
| GIT-04 | K | Sır, üretilmiş dosya ve büyük binary commit edilmez; lock dosyaları bağımlılık commit'iyle birlikte gider. |
| GIT-05 | Y | WIP ve fixup commit'leri main'e girmez; birleştirmeden önce `git commit --fixup` + `git rebase --autosquash` ile temizlenir. |
| GIT-06 | K | Force push yalnız kendi dalına ve `--force-with-lease` ile; main'e asla. |
| GIT-07 | O | Üretilmiş ve lock dosyaları hariç yaklaşık 400 satırı aşan commit bölünmeye adaydır. |
| GIT-08 | O | Dal adı `<type>/<app>-<modül>-<kısa-açıklama>`, kebab-case (ör. `fix/mobile-auth-token-refresh`). |
| GIT-09 | Y | main korumalıdır; PR **merge commit** ile birleşir. Dal commit'leri hash'leriyle main'e girer, böylece atomik geçmiş ve `.git-blame-ignore-revs` korunur. Squash ve rebase merge kullanılmaz. PR başlığı Conventional Commit header'ıdır. |
| GIT-10 | O | Hotfix yayınlanan etiketten açılan dalda yapılır; `fix` commit'i main'e de alınır, mesaj aynen korunur. |
| GIT-11 | Y | Her iş, güncel main'den açılan ayrı bir worktree ve dalda yapılır; main'e doğrudan commit atılmaz. Worktree'ler ana reponun kardeş dizini altında (`../plans-wt/<kısa-ad>`) açılır; repo içinde alt dizin kullanılmaz. Yeni worktree'de `pnpm install` yerine `pnpm worktree:init` (`node scripts/init-worktree.mjs`) kullanılır. PR birleştikten sonra dosya kalabalığını önlemek için ilgili worktree (`git worktree remove`) ve yerel dal gecikmeden silinir. Ortak bir checkout'ta yalnız kendi dosyaların commit edilir (`git commit -- <yollar>`). |
| GIT-12 | Y | Her PR bir issue'ya bağlanır (`Closes #n`); issue'su olmayan iş için önce issue açılır. |

## 7. Otomasyon (AUT)

| ID | Önem | Kural |
|---|---|---|
| AUT-01 | Y | commitlint `@commitlint/config-conventional` üzerine proje kurallarıyla çalışır: `scope-required-for-code`, `scope-format`, `scope-matches-paths`. |
| AUT-02 | Y | husky: `pre-commit` lint-staged çalıştırır (Prettier; mobilde önce ESLint `--fix`), `commit-msg` commitlint çalıştırır. Hook'u doğrudan `commitlint` çağırır (`pnpm exec` Windows'ta takılıyor). |
| AUT-03 | K | `commit-msg` hook’u commit mesajlarını yerelde lint eder. GitHub Actions kapalı olduğundan PR için ikinci bir otomatik kontrol yoktur; hook’lar atlanmaz. |
| AUT-04 | Y | Scope–yol denetimi (MOD-05) `commitlint.config.cjs` içindeki `scope-matches-paths` kuralıdır; birden çok uygulamaya dokunan commit reddedilir. |
| AUT-06 | O | Sürüm ve changelog otomasyonu ilk beta build'inde release-please ile uygulama başına kurulur; o zamana kadar changelog tutulmaz. |
| AUT-07 | O | Dependabot commit öneki NuGet güncellemeleri için `build(deps)`’tir. |
| AUT-08 | Y | Lisans ve ücret modeli [dependencies.md](dependencies.md)'ye göre denetlenir. |

## 8. Kural setleriyle birlikte kullanım (INT)

| ID | Önem | Kural |
|---|---|---|
| INT-01 | Y | Refactor'da her refactor türü ayrı `refactor(...)` commit'idir; davranış değişikliği ayrı `feat`/`fix`. Davranışın korunduğu derleme ve inceleme ile gösterilir. |
| INT-02 | O | Bir standart bulgusunu gideren commit kural ID'sini footer'da taşır (`Rule: SPG-02`). |
| INT-03 | Y | Ücretli paketten davranışsız geçiş `refactor`, yalnız sürüm güncellemesi `build(deps)`. |
| INT-04 | Y | Mevcut mimari testler korunur ancak otomatik veya yerel olarak çalıştırılmaz. Modül sınırı (ARC-02) inceleme ajanıyla denetlenir. |
| INT-05 | O | Ajanın attığı commit'ler aynı kurallara tabidir; ajan emin değilse bölmeyi seçer, tür veya scope'tan emin değilse tek soru sorar. |

Kullanılmayan ID'ler: MOD-02 (CODEOWNERS ve modül etiketleri; tek geliştirici), MOD-03 (SCP-02'ye katıldı), AUT-05 (CODEOWNERS).

## Ek A. Doğru örnekler

```
feat(api/books): accept a session date when recording reading

Readers log yesterday's pages the next morning. The request now takes
an optional SessionDate; without it the current instant is used.

Refs: #42
```

```
fix(mobile/plan): keep unsent day changes when the server rejects them

A permanent 4xx moved the day to the dead-letter queue and the local
edit was lost. The day is now kept and can be restored from the sync
notice. Verified by rejecting a save on the dev API.

Refs: #61
```

```
refactor(api/sports): extract personal record update into the aggregate

Behavior is unchanged; local build and review cover the path.

Rule: DDD-01
```

```
feat(api/books)!: remove the flat notes field from book responses

BREAKING CHANGE: `notes` is removed; clients read `book.notes`, which
was added earlier alongside it. minSupportedVersion is now 0.4.0, the
first mobile build that reads only the nested field.

Refs: #104
```

## Ek B. Yanlış → doğru

| Yanlış | Sorun | Doğru |
|---|---|---|
| `fixed bug` | Tür ve scope yok, içeriksiz | `fix(api/exams): reject a zero wrong-answer divisor` |
| `feat: Added new stuff.` | Büyük harf, geçmiş zaman, nokta | `feat(mobile/today): add end-of-block card` |
| `style(mobile/plan): make button blue` | Görsel değişim `style` değildir | `fix(mobile/plan): use primary color for the save button` |
| `feat(api): add endpoint, fix pricing, format files` | Üç ayrı değişiklik | `feat`, `fix`, `style` olarak üç commit |
| `feat(api/books,goals): …` | İki modül tek commit'te | Ayrı commit ve PR (MOD-01, MOD-04) |
| `update`, `wip` | İçeriksiz | Birleştirmeden önce `--fixup` ile eritilir |
