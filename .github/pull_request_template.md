<!-- Başlık: Conventional Commit header'ı, ör. feat(mobile/plan): add end-of-block card. Birleştirme merge commit ile yapılır. -->

Closes #

## Ne değişti?

## Neden?

## Nasıl doğrulandı?

- [ ] Yerel kalite kapısı tamamlandı — api: `dotnet build -c Release` ve `dotnet format --verify-no-changes`; mobile: `lint` ve `type-check`; paket: `type-check`
- [ ] İnceleme ajanı (`backend-reviewer` / `mobile-reviewer`): K ve Y bulgusu yok ya da açıkça kabul edildi
- [ ] (Mobil) Gerçek Android cihaz veya emülatörde denendi: <!-- cihaz + Android sürümü -->

## Mobil UI kontrol listesi (UI değiştiyse)

<!-- docs/standards/ui-ux.md -->

- [ ] Açık ve koyu tema ekran görüntüsü eklendi
- [ ] %200 yazı ölçeğinde kırpılma yok
- [ ] Etkileşimli öğeler ≥48dp, `accessibilityRole` ve `accessibilityLabel` var; TalkBack ile denendi
- [ ] Yükleniyor / boş / hata / çevrimdışı durumları var
- [ ] Yalnızca `@personalhub/ui-tokens/native` token'ları kullanıldı

## Onay gerektirenler

<!-- Public API sözleşmesi, DB şeması / migration, yeni bağımlılık. Yoksa "Yok" yaz. -->

## Notlar / riskler

<!-- Native değişiklik (yeni build gerekir mi?), geri alma planı -->
