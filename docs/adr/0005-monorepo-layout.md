# ADR 0005: Monorepo düzeni: `apps/` + `packages/`, kökte yalnızca repo araçları

- Durum: Kabul edildi
- Tarih: 2026-10-20

## Bağlam

Kökte `node_modules` ve JavaScript araç dosyaları (`package.json`, `turbo.json`, `.husky/`, commitlint, Prettier) görülünce bunların mobil uygulamaya ait olduğu, uygulamaların `src/api` ve `src/mobile` altına ayrılması gerektiği soruldu. İnceleme kökte paketlere ait tek dosya buldu: api-client, shared ve ui-tokens'ın genişlettiği `tsconfig.base.json`. Turborepo bir görevin hash'ine varsayılan olarak paket klasöründeki dosyaları katar; kökteki bir dosya ancak `globalDependencies` ile girer. Bu yüzden `tsconfig.base.json` değiştiğinde paketlerin `type-check` önbelleği geçersiz olmuyordu.

## Karar

1. **Düzen `apps/<uygulama>` + `packages/<paket>` olarak kalır.** `apps/` çalıştırılan ve dağıtılan uygulamalardır (`api`, `mobile`); `packages/` paylaşılan kütüphaneler ve araç yapılandırmasıdır. Turborepo ve Expo monorepo kılavuzları bu düzeni kullanır, pnpm workspace de doğrudan destekler. Kökte `src/` kullanılmaz: `src/` tek bir projenin kaynak klasörü anlamını taşır (`apps/mobile/src` zaten var, `src/mobile/src` olurdu), uygulama ile paylaşılan paket ayrımını kaybettirir ve workspace, commitlint scope–yol eşlemesi, CI yol filtreleri, Docker Compose gibi bu düzene bağlı her yolu fayda getirmeden kırar.
2. **Kök yalnızca repo genelini yöneten dosyaları taşır:** workspace ve görev çalıştırıcı (`package.json`, `pnpm-workspace.yaml`, `pnpm-lock.yaml`, `turbo.json`), her commit'e uygulanan kalite araçları (`.husky/`, `commitlint.config.cjs`, `lint-staged.config.cjs`, Prettier, `.editorconfig`, `.gitattributes`), git ayarları (`.gitignore`, `.git-blame-ignore-revs`), repodaki JavaScript araçlarının ve CI'daki Node adımlarının sürümü (`.nvmrc`), yerel geliştirme yığını (`docker-compose.yml`, `.env.example`) ve dokümanlar. Kalite araçları Node ile çalıştığı için JavaScript dosyalarıdır; API commit'leri de aynı hook'lardan geçer, yani mobil uygulamaya ait değildir.
3. **Uygulamaya veya pakete ait yapılandırma kendi klasöründe durur:** Expo, EAS, ESLint, Jest ve tsconfig `apps/mobile`'da; .NET SDK, paket ve analiz ayarları `apps/api`'de; paketlerin ortak TypeScript ayarı `packages/typescript-config`'te. Paketler bu ayarı `devDependencies` ile alır. `turbo.json`'daki görevler `dependsOn: ["^build"]` ile bağımlılıklarına bağlı olduğu için ayar paketi görev grafiğine transit node olarak girer ve değişikliği bağımlı paketlerin önbelleğini geçersiz kılar. Bu bağımlılık kaldırılırsa geçersizleşme de sessizce kaybolur. Reddedilen alternatif: dosyayı kökte bırakıp `globalDependencies`'e eklemek; bu, mobil ve api dahil tüm görevlerin önbelleğini geçersiz kılar.
4. **Her workspace'in kendi `node_modules` klasörü olması pnpm'in tasarımıdır.** pnpm paket dosyalarını global depodan kökteki sanal depoya (`node_modules/.pnpm`) hard link'ler; `apps/mobile/node_modules` yalnızca mobilin `package.json`'unda yazan bağımlılıklara bağlantı (Windows'ta junction) içerir. Böylece başka bir workspace'in bağımlılığı import edilemez; Node üst klasörlere de baktığı için kökün `devDependencies`'i (typescript, prettier, turbo) bu korumanın dışındadır. Kurulum her zaman repo kökünden, `devEngines`'te sabitlenen pnpm sürümüyle yapılır. Bir uygulama klasöründe workspace dışı (`--ignore-workspace`) ya da başka bir ortamdan (ör. WSL) yapılan kurulum farklı bir sanal depoya bağlantı bırakır; pnpm bu bağlantıları sonraki kurulumlarda temizlemez.

## Sonuçlar

- (+) Turborepo, pnpm ve Expo dokümanlarındaki düzenle uyumlu; araçlar ek yapılandırma istemez.
- (+) Ortak TypeScript ayarı değişince yalnızca onu kullanan paketlerin ve onlara bağlı görevlerin önbelleği geçersiz olur.
- (−) Kökte JavaScript araç dosyaları görünür; bu, repo araçlarının Node tabanlı olmasının sonucudur.
- .NET'te yaygın `src/` + `tests/` ayrımı (`apps/api/src/...`, `apps/api/tests/...`) şimdilik uygulanmadı; tek test projesi var. Test projeleri çoğalırsa ayrı bir ADR ile değerlendirilir.
