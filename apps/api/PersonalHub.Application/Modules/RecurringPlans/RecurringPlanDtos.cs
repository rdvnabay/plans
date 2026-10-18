using PersonalHub.Application.Modules.DailyTimeline;

namespace PersonalHub.Application.Modules.RecurringPlans;

public sealed record CreateRecurringPlanRequest(
    string Title,
    string Type,
    // ISO hafta günleri: 1 = Pazartesi … 7 = Pazar.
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
    // Boşsa kullanıcının bugünü.
    DateOnly? StartDate = null,
    DateOnly? EndDate = null,
    // Verilirse başlangıç günündeki bu tekil plan tekrara dönüştürülür.
    Guid? ReplaceActivityId = null,
    string? Category = null,
    // Çevrimdışı istemci kimliği kendisi üretebilir; aynı kimlikle tekrar gönderim yeni kural açmaz.
    Guid? Id = null) : IPlanContentRequest;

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

public sealed record RecurringPlanDto(
    Guid Id,
    string Title,
    string Type,
    string? Start,
    string? End,
    string Note,
    Guid? LinkedBookId,
    string? LinkedBookTitle,
    string? SourceRecordId,
    string? SourceModuleKey,
    string? SourceLabel,
    string? ExamType,
    string? TargetUnit,
    int? TargetValue,
    IReadOnlyList<int> Weekdays,
    string? Category,
    DateOnly StartDate,
    DateOnly? EndDate,
    DateTime CreatedAt,
    DateTime UpdatedAt);

// "Bu ve sonraki günler" değişikliğinin sonucu: geçerli kural (bittiyse null) ve değişiklik günü.
public sealed record RecurringPlanChangeDto(RecurringPlanDto? Plan, DailyTimelineDayDto? Day);
