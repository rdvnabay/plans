namespace PersonalHub.Modules.RecurringPlans.Domain;

public sealed record RecurringPlanContent(
    string Title,
    RecurringPlanActivityType Type,
    TimeOnly? Start,
    TimeOnly? End,
    string? Note = null,
    Guid? LinkedBookId = null,
    string? LinkedBookTitle = null,
    string? SourceRecordId = null,
    string? SourceModuleKey = null,
    string? SourceLabel = null,
    string? ExamType = null,
    RecurringPlanTargetUnit? TargetUnit = null,
    int? TargetValue = null,
    string? Category = null)
{
    public RecurringPlanContent Normalize()
    {
        ArgumentException.ThrowIfNullOrWhiteSpace(Title);
        if (!Enum.IsDefined(Type)) throw new ArgumentOutOfRangeException(nameof(Type));
        if (Start.HasValue != End.HasValue) throw new ArgumentException("Start and end must be set together.");
        if (TargetUnit.HasValue != TargetValue.HasValue) throw new ArgumentException("Target unit and value must be set together.");
        if (TargetValue is <= 0) throw new ArgumentOutOfRangeException(nameof(TargetValue));
        if (TargetUnit.HasValue && !Enum.IsDefined(TargetUnit.Value)) throw new ArgumentOutOfRangeException(nameof(TargetUnit));
        return this with
        {
            Title = Title.Trim(),
            Note = Clean(Note),
            LinkedBookTitle = Clean(LinkedBookTitle),
            SourceRecordId = Clean(SourceRecordId),
            SourceModuleKey = Clean(SourceModuleKey),
            SourceLabel = Clean(SourceLabel),
            ExamType = Clean(ExamType),
            Category = Clean(Category)
        };
    }

    private static string? Clean(string? value) => string.IsNullOrWhiteSpace(value) ? null : value.Trim();
}
