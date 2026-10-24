namespace PersonalHub.Application.Modules.RecurringPlans.Contracts;

public interface IRecurringPlanContentRequest
{
    string Title { get; }
    string Type { get; }
    string? Start { get; }
    string? End { get; }
    string? Note { get; }
    Guid? LinkedBookId { get; }
    string? LinkedBookTitle { get; }
    string? SourceRecordId { get; }
    string? SourceModuleKey { get; }
    string? SourceLabel { get; }
    string? ExamType { get; }
    string? TargetUnit { get; }
    int? TargetValue { get; }
    string? Category { get; }
}
