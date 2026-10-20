---
paths:
  - "apps/api/**"
---

# Backend (`apps/api`)

Bu alanda değişiklik yapmadan önce aşağıdaki standartları oku ve uygula. Dosyalar en altta içe aktarılır; içerikleri bağlamda görünmüyorsa Read ile aç.

- `docs/standards/backend.md`: mimari, use case şekli, DDD, veri erişimi ve kalite kuralları
- `docs/standards/backend-modules.md`: bir tipin klasörü ve namespace'i, modüller arası izinli bağımlılıklar
- `docs/standards/security.md`: SEC kuralları
- HTTP sözleşmesine dokunan işte `docs/standards/api-http.md`, paket eklerken `docs/standards/dependencies.md`

Yeni uç veya use case: `api-endpoint` skill'i. Şema, migration veya EF snapshot: `ef-migration` skill'i ve açık onay.

Commit öncesi: `apps/api` içinde Release build ve format; staged diff `backend-reviewer` ajanına (`commit` skill'i).

@../../docs/standards/backend.md
@../../docs/standards/backend-modules.md
@../../docs/standards/security.md
