using PersonalHub.Application.Modules.DailyTimeline.Contracts;

namespace PersonalHub.Application.Modules.RecurringPlans.Contracts;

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
