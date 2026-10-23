---
paths:
  - "apps/api/PersonalHub.Api/**"
  - "apps/api/Modules/*/*.Api/**"
  - "apps/api/Modules/*/*.Contracts/**"
  - "packages/api-client/**"
  - "apps/mobile/src/api/**"
---

# API sözleşmesi

Bu alanda değişiklik yapmadan önce aşağıdaki standartları oku ve uygula. Dosyalar en altta içe aktarılır; içerikleri bağlamda görünmüyorsa Read ile aç.

- `docs/standards/api-http.md`: route, durum kodları, `{ data }` zarfı, hata biçimi, tarih, kimlik, sayfalama, sürümleme

Bu dosyalar API sözleşmesinin bir tarafıdır. Mevcut sözleşmede kırıcı değişiklik (`docs/standards/git.md` BRK-02) açık onay ister (`needs-approval`); geriye uyumlu ekleme serbesttir. Sunucu ve mobil tarafı ayrı commit'lerde, api → shared → mobile sırasıyla gider.

@../../docs/standards/api-http.md
