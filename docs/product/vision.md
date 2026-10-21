# Ürün vizyonu

_İvme: "kendin için planla, farklı alanlardaki ilerlemeni takip et" · Sprint ve backlog: [GitHub Projects](https://github.com/users/rdvnabay/projects/9)_

## Kim için, ne değer

- **Kim için:** sınava hazırlanan veya kişisel hedeflerine düzenli çalışmak isteyen, Android kullanan bireyler.
- **Değer önerisi:** tek bir **Bugün** ekranında günün planı, yapılan kayıtlar ve odak; sabah 2 dakikada planlama, akşam 2 dakikada kapanış; seri baskısı yerine tutarlılık.
- **Model:** plan yapılacak işi, kayıt yapılanı tutar; ikisi Gün akışında birleşir ve plan kayıtla tamamlanır ([day-flow.md](day-flow.md)). Alanlar (sınav, kitap, spor, dil, İslami gelişim, bütçe …) aynı akışa kayıt üretir.
- **Platform:** mobil öncelikli, tek istemci Expo; önce Android ([ADR 0004](../adr/0004-remove-web-client-mobile-first.md)).

## Beta hedefi ve hipotezler

Herkese açık yayın yerine **sınırlı süreli kapalı beta**: Google Play kapalı test, 12–30 tester, en az 14 gün ([ADR 0003](../adr/0003-mobile-stack-and-closed-beta.md), [../guides/mobile-release.md](../guides/mobile-release.md)).

1. Hızlı ekleme ve zamanlanmış plan, kullanıcıların en az %60'ının haftada en az 4 gün plan yapmasını sağlar.
2. Gün kapanışı ritüeli ertesi gün planlama oranını artırır.
3. Tutarlılık skoru ve "iki kez kaçırma" kuralı, seri kırıldıktan sonra bırakmayı azaltır.

Beta kapısı: internal halkada crash-free ≥ %99.5, P0/P1 hata yok, beta kontrol listesi tamam.

## Ürün kuralları

Araştırmadan çıkarılan ve her işte geçerli kurallar ([research.md](research.md)):

1. Tutarlılık oranı seriden önemlidir; seri dondurma ve "iki kez üst üste kaçırma". Utandırıcı dil yok.
2. Plan ve alışkanlıkta isteğe bağlı "ne zaman / nerede / en küçük versiyon" alanları.
3. Hedef → haftalık ara hedef → günlük plan zinciri; her hedefin ilerlemesi görünür.
4. Tahmini ve gerçek süre karşılaştırılır; planlanabilir süre boş sürenin %80'idir.
5. Sabah planlama ≤ 2 dk, akşam kapanış ≤ 2 dk, haftalık gözden geçirme ≤ 10 dk; atlamak cezasızdır.
6. Liderlik tablosu, ceza mekaniği ve upsell yok; oyunlaştırma kapatılabilir.
7. Bildirimler bağlam içinde izinle, günde en fazla 3 proaktif bildirim, sessiz saatler varsayılan açık.
8. Kitap silinince o kitap için geçmişte tutulan okuma kayıtları ve günlükteki kayıt anında saklanan kitap adı korunur.

## Kapsam dışı

- Serbest metinden doğal dil ayrıştırmalı hızlı ekleme ve ayrı bir Inbox (ADR 0006; ürün plan + kayıt modeline geçti).
- Web istemcisi (ADR 0004).
- Üçüncü taraf analitik SDK'sı; uzaktan push bildirimi (beta kapsamı dışında).

## Riskler

| Risk | Önlem |
|---|---|
| Eşitleme hatası veri kaybına yol açar | Outbox, istemci kimliği ve sürüm denetimi; beta öncesi uçak modu senaryoları; sunucuda geri alınabilir silme |
| Exact alarm kısıtları hatırlatmaları geciktirir | Bağlam içinde izin, kullanıcıya şeffaf bilgi, best-effort yedek |
| Tek geliştirici kapasitesi | Sprint'ler demo edilebilir dilimler; esnek işler (widget) ilk düşer |
| Play incelemesi veya hesap doğrulaması gecikir | Hesap erkenden açılır; Firebase App Distribution yedek kanal |
