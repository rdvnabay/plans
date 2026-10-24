using PersonalHub.Modules.RecurringPlans.Application.Contracts;

namespace PersonalHub.Modules.RecurringPlans.Application.Inputs;

internal sealed record CreateRecurringPlanInput(
    string Title, string Type, IReadOnlyList<int> Weekdays, string? Start = null, string? End = null,
    string? Note = null, Guid? LinkedBookId = null, string? LinkedBookTitle = null,
    string? SourceRecordId = null, string? SourceModuleKey = null, string? SourceLabel = null,
    string? ExamType = null, string? TargetUnit = null, int? TargetValue = null,
    DateOnly? StartDate = null, DateOnly? EndDate = null, Guid? ReplaceActivityId = null,
    string? Category = null, Guid? Id = null) : IRecurringPlanInput;
