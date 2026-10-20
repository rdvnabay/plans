# ADR 0006: Kuralların tek kaynağa indirilmesi, GitHub Projects ve Claude Code düzeni

- Durum: Kabul edildi
- Tarih: 2026-10-20

## Bağlam

Kurallar, planlar ve bulgular 27 dokümana dağılmıştı ve aynı konu birden çok yerde, bazen çelişerek yazılıydı:

- Sprint ve yol haritası dört yerde duruyordu (mobil sprint planı, web dönemi yol haritası, Expo yol haritası, iki denetim raporunun önerdiği sıra) ve gerçek durumdan kopmuştu: Sprint 2'nin büyük kısmını gün akışı tasarımı geçersiz kılmıştı, Sprint 1 altyapısı ise hâlâ açıktı.
- Backend kuralları üç dokümana ve bir özete bölünmüştü; genel amaçlı kural seti modül-başına-proje ve karakterizasyon testi istiyordu.
- Mobil kurallarda `themedStyles` ile `StyleSheet.create` çelişiyordu; olmayan dosyalara (i18n, flags, CHANGELOG) ve commitlint'in reddettiği bir scope'a başvuruluyordu.
- Git kural seti squash merge diyordu, PR'lar merge commit ile birleşiyordu.
- Yerelde test çalıştırma talimatları, "yeni test yazılmaz, yerelde test çalıştırılmaz" tercihiyle çelişiyordu.
- Repoda issue yoktu; commit kurallarının istediği `Refs: #n` bağlanacak bir yer bulamıyordu.
- Claude Code oturumu `apps/mobile` içinde başlarsa oradaki `CLAUDE.md` yüzünden kök `AGENTS.md` yüklenmiyordu.

## Karar

1. **Her konunun tek kaynağı var.** Normatif kurallar `docs/standards/` (git, backend, backend-modules, api-http, typescript, mobile, ui-ux, security, dependencies), süreç `docs/process.md`, rehberler `docs/guides/`, ürün `docs/product/`, kararlar `docs/adr/`. Dizin: `docs/README.md`. Başka yerde kural tekrar edilmez, bağlantı verilir.
2. **İş takibi GitHub Projects'tedir** ([İvme — Yol Haritası](https://github.com/users/rdvnabay/projects/9)): 2 haftalık sprint'ler (Sprint 1: 19 Ekim 2026), Status/Öncelik/Boyut alanları, tür/alan/işaret etiketleri. Sprint hikâyeleri ve denetim raporlarındaki açık maddeler issue'lara taşındı (#53–#119); rapor ve yol haritası dosyaları silindi.
3. **Birleştirme merge commit iledir.** Dal commit'leri hash'leriyle main'e girer; atomik commit geçmişi ve `.git-blame-ignore-revs` korunur.
4. **API/HTTP standardı** mevcut sözleşmeyi esas alır: `{ data }` zarfı, RFC 9457 ProblemDetails + `traceId`, camelCase enum'lar, ISO-8601 UTC, istemci UUID'siyle idempotent oluşturma, `version`/`expectedVersion` ile 409, yeni listelerde cursor sayfalama. Sözleşmenin tek kaynağı sunucudur; TypeScript tipleri OpenAPI'den üretilecektir (#114).
5. **Mobil:** stil `themedStyles` + ui-tokens; çoklu dil ve feature-flag altyapısı ihtiyaç doğana kadar yok; cihazdaki veri katmanı AsyncStorage + outbox, SQLite + Drizzle yalnız ölçülen ihtiyaçla (#78).
6. **Ürün kapsamı:** Inbox ve serbest metinden doğal dil ayrıştırmalı hızlı ekleme iptal edildi; ürün "plan + kayıt" modelidir.
7. **Test politikası:** yeni test yazılmaz, testler yerelde çalıştırılmaz; mevcut testler silinmez ve CI'da koşar. Karakterizasyon testi ve Maestro zorunlulukları kaldırıldı.
8. **Sürüm etiketi** `<app>-v<semver>`; changelog ve sürüm otomasyonu ilk beta build'inde kurulur. Bağımlılık güncellemeleri NuGet ve GitHub Actions için Dependabot ile, Expo paketleri SDK yükseltmesiyle yapılır.
9. **Claude Code düzeni:** kök `AGENTS.md` tek giriş noktasıdır ve kökteki `CLAUDE.md` onu içe aktarır; alan kuralları `.claude/rules/` ile ilgili dosyaya dokunulunca yüklenir ve standartları içe aktarır; tekrarlanan akışlar skill (commit, pr, sprint, adr, api-endpoint, mobile-screen, ef-migration), bağımsız inceleme ajan (backend-reviewer, mobile-reviewer, ux-designer), kesin kurallar hook'tur (oturum sonu kalite kapısı, main'e commit ve hook atlama engeli).

## Alternatifler

- **Raporları `docs/archive/` altında tutmak:** reddedildi; eski bulguların güncel kural sanılması riski var. Açık maddeler issue'larda, dosyalar git geçmişinde.
- **Squash merge:** reddedildi; dal içi atomik commit'ler ve scope–yol denetimi anlamını yitirir, biçim commit'lerinin hash'i değişir.
- **Kuralları `.claude/rules/` içinde özet olarak tekrar yazmak:** reddedildi; özet ile standart zamanla ayrışıyordu (mobil stil çelişkisi bunun örneği).
- **Inbox ve doğal dil hızlı eklemeyi backlog'da tutmak:** reddedildi; gün akışı tasarımıyla çakışıyor.

## Sonuçlar

- (+) Her kuralın tek yeri var; ajanlar ve insanlar aynı metni okur, çelişki çıkınca tek dosya düzeltilir.
- (+) İş, issue → dal → commit (`Refs:`) → PR (`Closes`) zinciriyle izlenebilir; proje durumu otomatik ilerler.
- (−) Eski dokümanlara verilmiş dış bağlantılar kırılır; repo içindeki bağlantılar güncellendi.
- (−) Test yazılmadığı için davranış koruması derleme, inceleme ve CI'daki mevcut testlere dayanır; bu bilinçli bir ürün önceliği tercihidir.
- ADR 0003'ün uygulanmayan maddeleri (Zustand, react-hook-form, date-fns, Maestro) bu kararla düşer; SQLite kararı #78'e bırakıldı.
