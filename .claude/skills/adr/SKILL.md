---
name: adr
description: Kalıcı bir mimari, yığın, süreç veya standart kararını docs/adr altında numaralı ADR olarak yazar ve dizini günceller. "karar kaydet", "ADR yaz" isteklerinde ve bir standardı, teknolojiyi veya süreci kalıcı olarak değiştiren bir karar alındığında kullan.
---

# ADR

1. Sonraki numarayı `docs/adr/` içinden bul (dört hane).
2. `docs/adr/NNNN-<kebab-baslik>.md` dosyasını `docs/adr/README.md`'deki şablonla yaz: Durum, Tarih, Bağlam, Karar, Alternatifler, Sonuçlar. Türkçe; karar maddeleri ölçülebilir; açık işler issue bağlantısıyla.
3. Politika niteliğindeki bir karar (birleştirme yöntemi, test politikası, ücretli paket gibi) kullanıcı açıkça onaylamadan "Kabul edildi" yazılmaz; o zamana kadar "Önerildi".
4. Yerini aldığı ADR varsa yalnız onun durum satırını "Yerini aldı: ADR NNNN" yap ve yeni ADR dosyasına bağlantı ver; başka bir şeyini değiştirme.
5. `docs/adr/README.md` tablosuna satır ekle.
6. Karar bir standardı değiştiriyorsa ilgili `docs/standards/*.md` aynı PR'da güncellenir; standart tarihçe değil kural taşır.
7. Commit `docs(repo): record <karar> in adr NNNN`; karar bir kod değişikliğinin parçasıysa o değişikliğin commit'iyle birlikte.
