using PersonalHub.Application.Modules.DailyTimeline.Contracts;

namespace PersonalHub.Application.Modules.RecurringPlans.Contracts;

public sealed record UpdateRecurringPlanRequest(
    string Title,
    string Type,
    // Boş liste tekrarı değişiklik gününden itibaren bitirir; o günün planı tekil olarak kalır.
    IReadOnlyList<int> Weekdays,
    string? Start = null,
    string? End = null,
    string? Note = null,
    Guid? LinkedBookId = null,
    string? LinkedBookTitle = null,
    string? SourceRecordId = null,
    string? SourceModuleKey = null,
    string? SourceLabel = null,
    string? ExamType = null,
    string? TargetUnit = null,
    int? TargetValue = null,
    string? Category = null,
    // Kural bölünürse (değişiklik günü başlangıçtan sonraysa) yeni kuralın istemci kimliği; tekrar gönderim güvenlidir.
    Guid? NewPlanId = null,
    // Değişiklik gününden sonraki kuralın son günü; boşsa tekrar süresizdir.
    DateOnly? EndDate = null,
    // Tekrar biterken o günün henüz kaydedilmemiş örneği tekil plana dönüşür; istemci kimliği verirse o kullanılır
    // (cihazdaki kopyayla aynı kimlik olsun, eşitlemede çift plan oluşmasın).
    Guid? SingleActivityId = null) : IPlanContentRequest;
