
namespace PersonalHub.Modules.DailyTimeline.Application.Contracts;

public sealed record DailyTimelineActivityRequest(
    Guid Id,
    string Title,
    string Type,
    string? Start,
    string? End,
    string? Note,
    Guid? LinkedBookId,
    string? LinkedBookTitle,
    string? SourceRecordId,
    string? SourceModuleKey,
    string? Status,
    int? PagesRead,
    string? SourceLabel = null,
    string? ExamType = null,
    string? TargetUnit = null,
    int? TargetValue = null,
    string? Category = null,
    // Tekrarlayan planın o günkü örneğiyse kuralın kimliği; kayıtla örnek o gün için kalıcılaşır.
    Guid? RecurringPlanId = null) : IPlanContentRequest;
