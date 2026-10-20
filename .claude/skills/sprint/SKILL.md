---
name: sprint
description: GitHub Projects'teki İvme yol haritasını yönetir — issue açar ve projeye ekler, Status/Sprint/Öncelik/Boyut alanlarını ayarlar, sprint durumunu ve backlog'u listeler, sprint planlama ve kapanış özeti çıkarır. "issue aç", "sprint durumu", "backlog", "sprint'e al", "bunu takip et" isteklerinde ve iş sırasında ayrı bir iş fark edildiğinde kullan.
---

# Sprint ve backlog

Proje: https://github.com/users/rdvnabay/projects/9 (sahibi `rdvnabay`, numara 9), repo `rdvnabay/plans`. Alanlar ve akış: `docs/process.md` §1–3. `gh` token'ının `project` yetkisi olmalı; yoksa kullanıcı `gh auth refresh -h github.com -s project` çalıştırır.

## Komutlar

`node "${CLAUDE_SKILL_DIR}/project.mjs" <komut>`:

| Komut | Ne yapar |
|---|---|
| `sprint` veya `sprint "Sprint 3"` | Güncel (veya verilen) sprint'teki işler: numara, durum, öncelik, boyut, başlık |
| `backlog` | Sprint'e alınmamış açık işler, önceliğe göre |
| `create <spec.json>` | Issue açar (aynı başlıklı açık issue varsa yenisini açmaz), projeye ekler, alanları doldurur |
| `set <no> status=Hazır sprint="Sprint 2" priority=P1 size=M` | Alanları günceller; `sprint=none` sprint'ten çıkarır; projede olmayan issue'yu ekler |

`create` spec'i: `[{ "title": "…", "body": "…", "labels": ["feature", "area:mobile"], "sprint": "Sprint 2" | null, "status": "Hazır", "priority": "P2", "size": "M" }]`. Spec dosyasını scratchpad'e yaz.

## Issue yazımı

- Başlık Türkçe ve sonuç odaklı ("Plan ekranı 04:00 gün sınırını kullansın").
- Gövde: `## Amaç` veya `## Sorun`, `## Kabul kriterleri` (işaretlenebilir liste), `## Notlar` (kaynak, kanıt `dosya:satır`, bağımlılık).
- Etiket: bir tür (`feature`, `bug`, `tech`, `docs`), en az bir alan (`area:api`, `area:mobile`, `area:shared`, `area:repo`); gerekirse `security`, `accessibility`, `needs-approval`.
- Sprint'e alınan iş `Hazır`, sprint'siz iş `Backlog` durumunda açılır. Çok uygulamalı iş api → shared → mobile sırasıyla ayrı issue'lara bölünür.
- Sır, token veya kişisel veri issue'ya yazılmaz.

## Sprint ritüelleri

- **Planlama:** önceki sprint'in bitmeyenleri ve backlog'daki P0/P1 işler kapasiteye göre sprint'e alınır (`set … sprint="Sprint N" status=Hazır`); sığmayan backlog'da kalır.
- **Durum:** `sprint` çıktısı durum sırasına göre özetlenir; engel ve risk varsa ayrıca belirtilir.
- **Kapanış:** bitenler, taşınanlar ve öğrenilenler özetlenir; bitmeyenler sonraki sprint'e `set` ile taşınır. Bitmemiş iş bitmiş gibi raporlanmaz.
