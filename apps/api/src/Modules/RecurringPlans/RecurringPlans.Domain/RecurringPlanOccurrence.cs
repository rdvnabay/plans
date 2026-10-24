namespace PersonalHub.Modules.RecurringPlans.Domain;

public sealed record RecurringPlanOccurrence(
    Guid Id,
    Guid RecurringPlanId,
    string Title,
    RecurringPlanActivityType Type,
    TimeOnly? Start,
    TimeOnly? End,
    string? Note,
    Guid? LinkedBookId,
    string? LinkedBookTitle,
    string? SourceRecordId,
    string? SourceModuleKey,
    string? SourceLabel,
    string? ExamType,
    RecurringPlanTargetUnit? TargetUnit,
    int? TargetValue,
    string? Category);
