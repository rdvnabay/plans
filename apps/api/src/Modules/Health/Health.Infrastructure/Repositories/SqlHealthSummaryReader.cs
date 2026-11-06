using Microsoft.EntityFrameworkCore;
using PersonalHub.Modules.Health.Application.Abstractions;
using PersonalHub.Modules.Health.Application.Contracts;
using PersonalHub.Modules.Health.Infrastructure.Persistence;

namespace PersonalHub.Modules.Health.Infrastructure.Repositories;

internal sealed class SqlHealthSummaryReader(HealthDbContext context) : IHealthSummaryReader
{
    public async Task<IReadOnlyList<DailyStepCountDto>> GetStepsAsync(
        string userId,
        DateOnly from,
        DateOnly to,
        CancellationToken cancellationToken = default) =>
        await context.DailyStepCounts.AsNoTracking()
            .Where(entry => entry.UserId == userId && entry.Date >= from && entry.Date <= to)
            .OrderBy(entry => entry.Date)
            .Select(entry => new DailyStepCountDto(
                entry.Id.Value,
                entry.UserId,
                entry.Date,
                entry.Steps))
            .ToListAsync(cancellationToken);

    public async Task<IReadOnlyList<WeightMeasurementDto>> GetRecentWeightsAsync(
        string userId,
        int limit,
        CancellationToken cancellationToken = default) =>
        await context.WeightMeasurements.AsNoTracking()
            .Where(weight => weight.UserId == userId)
            .OrderByDescending(weight => weight.MeasuredAt)
            .Take(limit)
            .Select(weight => new WeightMeasurementDto(
                weight.Id.Value,
                weight.UserId,
                weight.MeasuredAt,
                weight.WeightKg,
                weight.Note))
            .ToListAsync(cancellationToken);

    public Task<int?> GetStepGoalAsync(
        string userId,
        CancellationToken cancellationToken = default) =>
        context.HealthSettings.AsNoTracking()
            .Where(settings => settings.UserId == userId)
            .Select(settings => (int?)settings.StepGoal)
            .FirstOrDefaultAsync(cancellationToken);
}
