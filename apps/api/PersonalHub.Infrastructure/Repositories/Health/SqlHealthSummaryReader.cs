using Microsoft.EntityFrameworkCore;
using PersonalHub.Application.Modules.Health.Abstractions;
using PersonalHub.Application.Modules.Health.Contracts;
using PersonalHub.Infrastructure.Data;

namespace PersonalHub.Infrastructure.Repositories.Health;

public sealed class SqlHealthSummaryReader(PersonalHubDbContext context) : IHealthSummaryReader
{
    public async Task<IReadOnlyList<DailyStepCountDto>> GetStepsAsync(string userId, DateOnly from, DateOnly to, CancellationToken cancellationToken = default) =>
        await context.DailyStepCounts.AsNoTracking()
            .Where(entry => entry.UserId == userId && entry.Date >= from && entry.Date <= to)
            .OrderBy(entry => entry.Date)
            .Select(entry => new DailyStepCountDto(entry.Id, entry.UserId, entry.Date, entry.Steps))
            .ToListAsync(cancellationToken);

    public async Task<IReadOnlyList<WeightMeasurementDto>> GetRecentWeightsAsync(string userId, int limit, CancellationToken cancellationToken = default) =>
        await context.WeightMeasurements.AsNoTracking()
            .Where(weight => weight.UserId == userId)
            .OrderByDescending(weight => weight.MeasuredAt)
            .Take(limit)
            .Select(weight => new WeightMeasurementDto(weight.Id, weight.UserId, weight.MeasuredAt, weight.WeightKg, weight.Note))
            .ToListAsync(cancellationToken);

    public Task<int?> GetStepGoalAsync(string userId, CancellationToken cancellationToken = default) =>
        context.HealthSettings.AsNoTracking()
            .Where(settings => settings.UserId == userId)
            .Select(settings => (int?)settings.StepGoal)
            .FirstOrDefaultAsync(cancellationToken);
}
