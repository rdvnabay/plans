using PersonalHub.Domain.Goals;

namespace PersonalHub.Domain.Abstractions;

/// <summary>Write port for the Goal aggregate.</summary>
internal interface IGoalAggregateRepository
{
    Task<Goal?> GetTrackedByIdAsync(
        GoalId id,
        string userId,
        CancellationToken cancellationToken = default);

    void Add(
        Goal goal);

    void Remove(
        Goal goal);
}
