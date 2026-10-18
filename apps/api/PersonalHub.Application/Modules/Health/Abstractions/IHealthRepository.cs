using PersonalHub.Domain.Health;

namespace PersonalHub.Application.Modules.Health.Abstractions;

/// <summary>Loads health aggregates for change; writes are committed with <see cref="SaveChangesAsync"/>.</summary>
public interface IHealthRepository
{
    Task<HealthSettings?> GetSettingsAsync(string userId, CancellationToken cancellationToken = default);
    Task<DailyStepCount?> GetStepsForDayAsync(string userId, DateOnly date, CancellationToken cancellationToken = default);
    Task<WeightMeasurement?> GetOwnedWeightAsync(string userId, Guid weightId, CancellationToken cancellationToken = default);
    void Add(HealthSettings settings);
    void Add(DailyStepCount steps);
    void Add(WeightMeasurement weight);
    void Remove(WeightMeasurement weight);
    Task SaveChangesAsync(CancellationToken cancellationToken = default);
}
