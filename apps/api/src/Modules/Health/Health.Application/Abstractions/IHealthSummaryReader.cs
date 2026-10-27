using PersonalHub.Modules.Health.Application.Contracts;

namespace PersonalHub.Modules.Health.Application.Abstractions;

/// <summary>Read-only projections for the health summary.</summary>
public interface IHealthSummaryReader
{
    Task<IReadOnlyList<DailyStepCountDto>> GetStepsAsync(string userId, DateOnly from, DateOnly to, CancellationToken cancellationToken = default);
    Task<IReadOnlyList<WeightMeasurementDto>> GetRecentWeightsAsync(string userId, int limit, CancellationToken cancellationToken = default);
    Task<int?> GetStepGoalAsync(string userId, CancellationToken cancellationToken = default);
}
