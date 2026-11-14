# Sınav Hazırlığı Hedefleri

## Amaç

Sınav hazırlığı modülünde (`apps/mobile/src/features/exams`) kullanıcının soru çözme dışında konu anlatımı/ders içeriği izleme gibi süreli çalışmaları ve deneme/konu net hedeflerini tek yerden belirleyip takip edebilmesi.

## Boyutlar

Her hedef üç eksenden oluşur:

| Eksen | Seçenekler | Açıklama |
|---|---|---|
| Dönem (`period`) | `daily`, `weekly`, `monthly`, `overall` | Günlük, haftalık, aylık sıfırlanan hedefler; `overall` yalnız `net` metriği içindir. |
| Metrik (`metric`) | `questions`, `durationMinutes`, `net` | Çözülen soru sayısı, toplam çalışma süresi (sorusuz konu çalışması dahil) veya net hedefi. |
| Kapsam (`scope`) | `exam`, `subject`, `topic` | Sınav geneli, tek ders veya tek konu düzeyi. |

## Alt Menü ve Akışlar

- **Alt gezinme (`ExamBottomNav`):** 5 sekme (`Özet · Konular · Hedefler · Deneme · Analiz`).
- **Hedefler sekmesi (`GoalsTab`):** Özet sayaçları (`Aktif Hedef`, `Tamamlanan`, `Ortalama`), dönem filtresi, ilerleme çubuklu hedef kartları, düzenleme ve `UndoToast` geri almalı silme.
- **Hedef formu (`GoalForm` in `Sheet`):** Metrik, dönem, kapsam (`Genel Sınav / Ders / Konu`), ders/konu seçicileri ve hazır adım preset'li `NumberStepper`. Aynı `(period, metric, scope, subjectId, topicId)` kombinasyonu seçildiğinde çakışma hatası yerine mevcut hedefi güncelleme moduna geçer.
- **Özet & Deneme entegrasyonu:** Genel sınav net hedefi `OverviewTab` kahraman kartında ve `MockExamsTab` hedef çizgisinde gösterilir.
