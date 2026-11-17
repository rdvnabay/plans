# Dokümanlar

Her konunun tek kaynağı vardır; başka yerde tekrar edilmez, oraya bağlantı verilir. Giriş noktası kökteki [AGENTS.md](../AGENTS.md)'dir.

| Konu | Kaynak |
|---|---|
| İş takibi: sprint, backlog, yol haritası | [GitHub Projects: İvme — Yol Haritası](https://github.com/users/rdvnabay/projects/9) |
| Süreç: issue → dal → commit → PR → sürüm, DoR/DoD, politikalar | [process.md](process.md) |
| Kararlar | [adr/](adr/README.md) |
| Git, commit ve PR | [standards/git.md](standards/git.md) |
| Backend kuralları | [standards/backend.md](standards/backend.md) |
| Backend klasör, namespace ve modül haritası | [standards/backend-modules.md](standards/backend-modules.md) |
| API ve HTTP sözleşmesi | [standards/api-http.md](standards/api-http.md) |
| TypeScript (mobil ve paketler) | [standards/typescript.md](standards/typescript.md) |
| Mobil | [standards/mobile.md](standards/mobile.md) |
| UI/UX | [standards/ui-ux.md](standards/ui-ux.md) |
| Güvenlik | [standards/security.md](standards/security.md) |
| Bağımlılıklar | [standards/dependencies.md](standards/dependencies.md) |
| Yerel geliştirme | [guides/local-development.md](guides/local-development.md) |
| Kimlik doğrulama: tasarım ve kurulum | [guides/auth.md](guides/auth.md) |
| Mobil dağıtım: EAS ve kapalı test | [guides/mobile-release.md](guides/mobile-release.md) |
| Ürün vizyonu ve ürün kuralları | [product/vision.md](product/vision.md) |
| İlk açılış onboarding akışı | [product/onboarding.md](product/onboarding.md) |
| Gün akışı tasarımı (plan + kayıt) | [product/day-flow.md](product/day-flow.md) |
| Geçmiş gün kaydı ve boş slotlar | [product/past-day-logging.md](product/past-day-logging.md) |
| Odak seansları (Bugün ekranı) | [product/focus-sessions.md](product/focus-sessions.md) |
| Mağaza (program ve rutin kataloğu) | [product/store.md](product/store.md) |
| Araştırma: rakipler, davranış bilimi, UI/UX | [product/research.md](product/research.md) |
| Sınav müfredatı kaynakları | [product/exam-curriculum-sources.md](product/exam-curriculum-sources.md) |

## Yazım kuralları

- Dokümanlar Türkçe yazılır; kod, komut ve tanımlayıcılar özgün haliyle kalır. Hâlâ İngilizce olan dokümanlar dokunuldukça çevrilir.
- Standart kural içerir, tarihçe içermez. Gerekçe ve tarihçe ADR'de, yapılacak iş GitHub issue'sundadır.
- Kural tablolarındaki her kuralın ID'si ve önemi (K, Y, O) vardır; ID'ler değiştirilmez ve kaldırılan ID yeniden kullanılmaz. ID'siz maddeler (ör. UI/UX bölümleri) bulguda bölüm numarasıyla anılır (`[ui-ux §7]`).
- Denetim ve inceleme bulguları dosyaya değil issue'ya yazılır.
- Standart değişikliği, onu gerektiren kod veya ADR ile aynı PR'da yapılır.
- Markdown Prettier dışındadır (`.prettierignore`).
