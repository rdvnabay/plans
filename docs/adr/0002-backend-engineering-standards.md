# ADR 0002: Backend mühendislik standartlarının kademeli uygulanması

- Durum: Kabul edildi; kısmen değiştirildi: 0009
- Tarih: 2026-10-15

## Bağlam

Backend, .NET 10, ASP.NET Core, EF Core ve SQL Server kullanan katmanlı bir modüler monolittir. Mevcut mimari API, Application, Domain ve Infrastructure projelerine ayrılmıştır. Standartlar güvenlik ve veri bütünlüğü için güncellenmiştir; tüm eski kodu tek seferde yeniden yazmak yüksek risk taşır.

## Karar

Yeni ve dokunulan kod hedef standartları izler. Mevcut kod tabanı analyzer uyarılarına açılır; uyarılar başlangıçta hata sayılmaz. Kurallar, modül modül ele alınır ve uyum arttıkça CI'da zorunlu hale getirilir.

Bu geçişte:

- Ortak .NET ayarları `Directory.Build.props` içine, NuGet sürümleri `Directory.Packages.props` içine alındı.
- `.editorconfig`, .NET analyzer'ları ve Meziantou.Analyzer eklendi.
- Global exception handler kaydedildi; istemciye dönen hata mesajları iç ayrıntı sızdırmayacak şekilde sadeleştirildi.
- Misafir kimlik doğrulaması yalnızca Development ortamında kaydediliyor.
- Parola gereksinimleri ve hesap kilidi güçlendirildi.
- CORS origin ayarları Options ile başlangıçta doğrulanıyor; istek boyutu, istek zaman aşımı ve güvenlik başlıkları tanımlandı.
- Production için HSTS ve HTTPS yönlendirmesi etkinleştirildi.
- Geliştirme bağlantı dizesi takip edilen appsettings dosyasından kaldırıldı. Yerel bağlantı User Secrets veya ortam değişkeni üzerinden sağlanır.

## Alternatifler

- Tüm entity, repository ve controller'ları bir kerede DDD kurallarına taşımak: reddedildi; modül davranışını ve veri uyumluluğunu riske atar.
- Tüm analyzer uyarılarını ilk değişiklikte build hatasına çevirmek: reddedildi; mevcut baseline bilinmeden CI'ı kırabilir.
- API açılışında production migration uygulamak: reddedildi; production şema değişiklikleri açık dağıtım adımı olmalıdır.

## Sonuçlar ve sonraki adımlar

- Mevcut API sözleşmeleri ve modül verileri korunur; standards baseline kademeli olarak azaltılır.
- Health modülündeki doğrudan DbContext erişimi ve anemic entity'ler gibi mevcut mimari sapmalar ayrıca modül geçişi gerektirir.
- E-posta doğrulama ve hesap kurtarma akışı yapılandırılmadan public production kayıtları açılmamalıdır.
- Test altyapısı, regresyon testleri ve architecture testleri bu uygulama isteğinde kapsam dışı bırakılmıştır.
- Sonraki adımlar: modül başına public kontrat/README, ownership sorgu taraması, EF migration üretiminin CI'a taşınması, warning baseline'ı oluşturduktan sonra CI format/analyzer kapıları.
