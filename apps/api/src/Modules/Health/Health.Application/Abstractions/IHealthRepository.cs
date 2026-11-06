using PersonalHub.Domain.Health;

namespace PersonalHub.Modules.Health.Application.Abstractions;

/// <summary>Loads health aggregates for change. Writes are not saved here; they are committed with <c>IUnitOfWork</c>.</summary>
internal interface IHealthRepository
{
    Task<HealthSettings?> GetSettingsAsync(
        string userId,
        CancellationToken cancellationToken = default);

    Task<DailyStepCount?> GetStepsForDayAsync(
        string userId,
        DateOnly date,
        CancellationToken cancellationToken = default);

    Task<DailyStepCount?> GetOwnedStepsAsync(
        string userId,
        DailyStepCountId stepsId,
        CancellationToken cancellationToken = default);

    Task<WeightMeasurement?> GetOwnedWeightAsync(
        string userId,
        WeightMeasurementId weightId,
        CancellationToken cancellationToken = default);

    void Add(HealthSettings settings);

    void Add(DailyStepCount steps);

    void Add(WeightMeasurement weight);

    void Remove(WeightMeasurement weight);

    void Remove(DailyStepCount steps);
}
