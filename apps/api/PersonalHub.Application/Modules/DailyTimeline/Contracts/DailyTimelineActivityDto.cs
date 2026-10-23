namespace PersonalHub.Application.Modules.DailyTimeline.Contracts;

public sealed record DailyTimelineActivityDto(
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
    string Status,
    int? PagesRead,
    string? SourceLabel,
    string? ExamType,
    string? TargetUnit,
    int? TargetValue,
    Guid? RecurringPlanId,
    string? Category,
    // Tekrar kuralından türetilmiş, henüz kaydedilmemiş örnek.
    bool IsRecurringInstance);
