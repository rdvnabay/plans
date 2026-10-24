namespace PersonalHub.Modules.RecurringPlans.Contracts;

/// <summary>A recurrence projected for one date, without exposing the RecurringPlan domain entity.</summary>
public sealed record RecurringPlanOccurrenceDto(
    Guid RecurringPlanId,
    Guid ActivityId,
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
    string? Category);
