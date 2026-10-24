namespace PersonalHub.Modules.RecurringPlans.Application.Contracts;

internal sealed record RecurringPlanDto(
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
