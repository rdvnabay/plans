namespace PersonalHub.Modules.RecurringPlans.Contracts;

/// <summary>Read-only date-specific recurrence projection for consuming modules.</summary>
public interface IRecurringPlanSchedule
{
    Task<IReadOnlyList<RecurringPlanOccurrenceDto>> ListActiveOnAsync(
        string userId,
        DateOnly targetDate,
        CancellationToken cancellationToken = default);
}
