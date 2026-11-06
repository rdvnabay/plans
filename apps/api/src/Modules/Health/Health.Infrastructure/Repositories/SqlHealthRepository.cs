using Microsoft.EntityFrameworkCore;
using PersonalHub.Domain.Health;
using PersonalHub.Modules.Health.Application.Abstractions;
using PersonalHub.Modules.Health.Infrastructure.Persistence;

namespace PersonalHub.Modules.Health.Infrastructure.Repositories;

internal sealed class SqlHealthRepository(HealthDbContext context) : IHealthRepository
{
    public Task<HealthSettings?> GetSettingsAsync(
        string userId,
        CancellationToken cancellationToken = default) =>
        context.HealthSettings.FirstOrDefaultAsync(
            settings => settings.UserId == userId,
            cancellationToken);

    public Task<DailyStepCount?> GetStepsForDayAsync(
        string userId,
        DateOnly date,
        CancellationToken cancellationToken = default) =>
        context.DailyStepCounts.FirstOrDefaultAsync(
            entry => entry.UserId == userId && entry.Date == date,
            cancellationToken);

    public Task<DailyStepCount?> GetOwnedStepsAsync(
        string userId,
        DailyStepCountId stepsId,
        CancellationToken cancellationToken = default) =>
        context.DailyStepCounts.FirstOrDefaultAsync(
            entry => entry.UserId == userId && entry.Id == stepsId,
            cancellationToken);

    public Task<WeightMeasurement?> GetOwnedWeightAsync(
        string userId,
        WeightMeasurementId weightId,
        CancellationToken cancellationToken = default) =>
        context.WeightMeasurements.FirstOrDefaultAsync(
            weight => weight.Id == weightId && weight.UserId == userId,
            cancellationToken);

    public void Add(HealthSettings settings) => context.HealthSettings.Add(settings);

    public void Add(DailyStepCount steps) => context.DailyStepCounts.Add(steps);

    public void Add(WeightMeasurement weight) => context.WeightMeasurements.Add(weight);

    public void Remove(WeightMeasurement weight) => context.WeightMeasurements.Remove(weight);

    public void Remove(DailyStepCount steps) => context.DailyStepCounts.Remove(steps);
}
