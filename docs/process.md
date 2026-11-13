# Süreç

_İş takibinden sürüme kadar çalışma akışı · Kurallar [standards/](standards/), kararlar [adr/](adr/README.md)_

## 1. İş takibi: GitHub Projects

Tek iş takip kaynağı [İvme — Yol Haritası](https://github.com/users/rdvnabay/projects/9) projesidir. Sprint, backlog ve yol haritası dokümanda tutulmaz; denetim ve inceleme bulguları rapor dosyasına değil issue'ya yazılır.

| Alan | Değerler |
|---|---|
| Status | Backlog → Hazır → Devam ediyor → İncelemede → Bitti. PR bağlanınca Devam ediyor, PR birleşince veya issue kapanınca Bitti otomatik. |
| Sprint | 2 haftalık iterasyon, Pazartesi başlar (Sprint 1: 19 Ekim 2026). |
| Öncelik | P0 acil (sprint'i durdurur) · P1 yüksek · P2 normal · P3 düşük |
| Boyut | S ≤ 1 gün · M 2–3 gün · L 4–5 gün · XL bölünmeli |

Etiketler: tür (`feature`, `bug`, `tech`, `docs`), alan (`area:api`, `area:mobile`, `area:shared`, `area:repo`), işaret (`security`, `accessibility`, `needs-approval`).

- Her iş bir issue'dur ve tek uygulama × tek modül kapsar. Çok uygulamalı özellik api → shared → mobile sırasıyla ayrı issue'lara bölünür.
- Sprint'e alınan iş **Hazır**, sprint'siz iş **Backlog** durumundadır.
- Görünümler: Sprint panosu (bu sprint), Backlog, Yol haritası, Tümü.

## 2. Sprint

- **Planlama (sprint başı):** önceki sprint'ten taşınanlar ve backlog'daki P0/P1 işler; kapasiteye sığmayan iş backlog'da kalır. Kapsam sabittir; tarih esnek değildir, sığmayan hikâye sonraki sprint'e taşınır.
- **Gün içi:** durum notu issue veya PR yorumu olarak.
- **Kapanış (sprint sonu):** bitenler, taşınanlar ve öğrenilenler projeye durum güncellemesi olarak yazılır. Bitmeyen iş bitmiş gibi raporlanmaz.

## 3. Definition of Ready ve Definition of Done

**Hazır (DoR):**

- Amaç veya kullanıcı hikâyesi ve kabul kriterleri yazılı; boyut verilmiş.
- UI işinde yükleniyor, boş, hata ve çevrimdışı durumları tanımlı; M ve L akışlarda tasarım notu onaylı ([standards/ui-ux.md](standards/ui-ux.md) §13).
- API bağımlılığı biliniyor (mevcut uç veya aynı sprint'te api issue'su).

**Bitti (DoD):**

- Kabul kriterleri karşılandı.
- Alanın kalite kapısı yerelde geçer (§5).
- İnceleme ajanının K ve Y bulguları düzeltildi ya da kullanıcı açıkça kabul etti.
- UI işinde: açık ve koyu tema, %200 yazı ölçeği, erişilebilirlik kontrolü; gerçek Android cihaz veya emülatörde denendi.
- İlgili standart veya doküman aynı PR'da güncellendi; PR `Closes #n` ile birleşti.

## 4. İş akışı

1. **Issue.** İşin issue'su yoksa önce açılır (alanları doldurulmuş olarak).
2. **Worktree ve dal.** Güncel main'den ayrı bir worktree ve `<type>/<app>-<modül>-<kısa-ad>` dalı açılır; main'e doğrudan commit atılmaz ([standards/git.md](standards/git.md) GIT-08, GIT-11).
3. **Geliştirme.** İlgili standarda göre; yapısal veya çok dosyalı işte önce bulgu ve öneri raporu, onaydan sonra uygulama.
4. **Commit.** Tek mantıksal değişiklik, tek uygulama, tek modül; tür ve scope [standards/git.md](standards/git.md)'ye göre; commit'ten önce kalite kapısı ve inceleme (§5).
5. **PR.** Başlık Conventional Commit header'ı, açıklama Türkçe; `Closes #n`. Yerel kalite kapısı ve inceleme tamamlanınca kullanıcı **merge commit** ile birleştirir.
6. **Kapanış.** Birleşmeyle issue kapanır, proje durumu Bitti olur; dal silinir, worktree kaldırılır.

## 5. Kalite kapısı ve inceleme

| Alan | Yerel kapı (commit öncesi) |
|---|---|
| api | `apps/api` içinde `dotnet build PersonalHub.slnx -c Release` (yeni uyarı yok) ve `dotnet format whitespace\|style PersonalHub.slnx --verify-no-changes` |
| mobile | `pnpm --filter @personalhub/mobile type-check` (staged dosyalarda ESLint `--fix` + Prettier `pre-commit` hook'unda çalışır; tam lint `pnpm --filter @personalhub/mobile lint`) |
| packages | `pnpm --filter <paket> type-check`; `typescript-config` değişince `pnpm --filter "...^@personalhub/typescript-config" type-check` |
| docs ve repo ayarı | `pnpm format:check` (Markdown hariç) |

- `pre-commit` hook'u Prettier'ı (mobilde önce ESLint `--fix`) staged dosyalara uygular; `commit-msg` hook'u commitlint'i çalıştırır. Hook'lar atlanmaz.
- Commit öncesi staged diff alanın inceleme ajanına incelettirilir (api: `backend-reviewer`; mobile ve paketler: `mobile-reviewer`). Bulgular `[KURAL-ID][önem] dosya:satır — sorun — öneri` biçimindedir. Yalnız diff'teki satırlar incelenir; eski sorunlar ayrı issue olur.
- Kimlik, yetki, sahiplik veya sırla ilgili değişiklikte PR öncesi `/security-review` çalıştırılır.
- GitHub Actions kapalıdır; PR’larda otomatik derleme, test, denetim veya dağıtım çalışmaz.

## 6. Politikalar

- **Test.** Öncelik ürün: yeni test yazılmaz ve testler yerelde veya otomatik iş akışlarında çalıştırılmaz. Mevcut test projeleri silinmez; değiştirilmiş davranış derleme, kalite kapısı ve inceleme ile doğrulanır.
- **Açık onay gerektirenler** (`needs-approval`): mevcut API sözleşmesinde kırıcı değişiklik ([standards/git.md](standards/git.md) BRK-02), DB şeması, migration ve EF snapshot, yeni bağımlılık, politika niteliğinde kural değişikliği. Geriye uyumlu API eklemesi onay gerektirmez.
- **Paketler.** Ücretli veya ticari lisanslı paket yok ([standards/dependencies.md](standards/dependencies.md)).
- **Dil.** Sohbet, doküman, issue ve PR açıklaması Türkçe; kod, tanımlayıcı ve commit mesajı İngilizce.
- **Kararlar.** Kullanıcının bilmediği teknik ayrıntıda gerekçeli karar verilir ve raporda belirtilir; politika kararı kullanıcıya sorulur. Kalıcı karar ADR olur (§8).
- **Eski kod.** Yalnız dokunulunca veya somut hata için düzeltilir; klasör görünümü için toplu taşıma yapılmaz.

## 7. Sürüm ve dağıtım

- Etiketler uygulama başınadır: `api-v<semver>`, `mobile-v<semver>` ([standards/git.md](standards/git.md) BRK-05). Changelog ve sürüm otomasyonu ilk beta build'inde kurulur.
- API dağıtımında migration açık bir adımdır; üretimde açılışta migration uygulanmaz.
- Mobil build, OTA ve kapalı test dağıtımı: [guides/mobile-release.md](guides/mobile-release.md).

## 8. Kararlar (ADR)

- Mimariyi, yığını, süreci veya bir standardı kalıcı olarak değiştiren karar `docs/adr/NNNN-baslik.md` olarak yazılır: Durum, Tarih, Bağlam, Karar, Alternatifler, Sonuçlar.
- ADR değiştirilmez; yerini alan yeni ADR yazılır ve eskisinin durumu "Yerini aldı" olur. Dizin: [adr/README.md](adr/README.md).
- Standart değişikliği, onu gerektiren ADR ile aynı PR'da yapılır.

## 9. Claude Code ile çalışma

- **Giriş noktası** `AGENTS.md`'dir; kökteki `CLAUDE.md` onu içe aktarır. Alan kuralları (`.claude/rules/`) ilgili dosyaya dokunulunca yüklenir ve o alanın standartlarını listeler.
- **Akışlar skill'dir:** `commit` (§4–5), `pr` (§4), `sprint` (§1–2), `adr` (§8), `api-endpoint`, `mobile-screen`, `ef-migration`. Kullanıcı `/commit` gibi adıyla da çağırabilir.
- **Ajanlar:** `backend-reviewer` ve `mobile-reviewer` commit öncesi incelemeyi yapar (§5); `ux-designer` M ve L akışlarda tasarım notu hazırlar (§3).
- **Hook'lar kuralı zorlar:** oturum sonunda değişen alanın derlemesi veya tip kontrolü; git komutlarında main'e commit, `--no-verify`, force push ve main'e push engellenir.
- **Hafıza:** Claude'un otomatik hafızası makineye özeldir; repo kuralları hafızaya kopyalanmaz, burada tutulur.
- **Günlük kullanım:** "#56'yı yap" → issue okunur, worktree ve dal açılır, standarda göre geliştirilir, `commit` ve `pr` ile kapanır. "Sprint durumu" veya "bunu backlog'a ekle" → `sprint` skill'i.
