---
name: pr
description: Bu repoda dalı push edip GitHub PR'ı açar — Conventional Commit başlığı, Türkçe açıklama, issue bağlantısı, doğrulama ve inceleme özeti. "PR aç", "pull request", "push edip PR" isteklerinde ve bir iş dalı bitince kullan.
---

# PR

Kurallar: `docs/standards/git.md` §6, `docs/process.md` §4.

1. **Kontrol:** dal main değil; `git status --short` temiz; daldaki commit'ler `commit` skill'inden geçti. WIP veya fixup commit'i varsa önce eritilir: `GIT_SEQUENCE_EDITOR=: git rebase -i --autosquash origin/main`.
2. **Güncelle:** `git fetch origin`; dal main'in gerisindeyse kendi dalını yeniden temellendir. Push edilmiş dalda yalnız `git push --force-with-lease`.
3. **Push:** `git push -u origin <dal>`.
4. **PR:** `gh pr create --base main --title "<type(scope): subject>" --body-file <dosya>`. Başka bir PR'ın dalı üzerine kurulan PR'da `--base <alttaki dal>`; alttaki birleşince GitHub tabanı main'e çevirir.
5. **Açıklama** (Türkçe, `.github/pull_request_template.md` başlıklarıyla):
   - İlk satır `Closes #n`; issue'yu kapatmıyorsa `Refs #n`.
   - **Ne değişti?** Dosya listesi değil, davranış ve kapsam.
   - **Neden?** Sorun ve karar; varsa ADR.
   - **Nasıl doğrulandı?** Çalıştırılan kapılar ve sonuçları, inceleme ajanının özeti (K/Y/O sayısı). Çalıştırılmayan bir şeyi çalıştırılmış gibi yazma.
   - **Onay gerektirenler:** API sözleşmesi, şema, migration, yeni bağımlılık.
   - **Notlar / riskler.**
   - Son satır, oturumun attribution talimatındaki PR satırıdır.
6. **Sonra:** PR issue'ya bağlanınca proje durumu "Devam ediyor", birleşince "Bitti" olur. CI'ı izle. Birleştirmeyi kullanıcı merge commit ile yapar; auto-merge açılmaz.
