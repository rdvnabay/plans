using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Domain.Health;
using PersonalHub.Modules.Health.Application.Abstractions;
using PersonalHub.Modules.Health.Application.Contracts;
using PersonalHub.Modules.Health.Application.Time;
using PersonalHub.Modules.Health.Contracts;

namespace PersonalHub.Modules.Health.Application.Queries.GetHealthSummary;

internal sealed class GetHealthSummaryQueryHandler(
    IHealthSummaryReader reader,
    IHealthTimeZoneApi timeZoneProvider,
    TimeProvider timeProvider) : IQueryHandler<GetHealthSummaryQuery, HealthSummaryDto>
{
    private const int DefaultRangeDays = 30;
    private const int MaxRangeDays = 367;
    private const int RecentWeightLimit = 100;

    public async Task<HealthSummaryDto> HandleAsync(GetHealthSummaryQuery query, CancellationToken cancellationToken = default)
    {
        var (from, to) = await ResolveRangeAsync(query, cancellationToken);
        var steps = await reader.GetStepsAsync(query.UserId, from, to, cancellationToken);
        var weights = await reader.GetRecentWeightsAsync(query.UserId, RecentWeightLimit, cancellationToken);
        var stepGoal = await reader.GetStepGoalAsync(query.UserId, cancellationToken) ?? HealthSettings.DefaultStepGoal;
        return new HealthSummaryDto(steps, weights, stepGoal);
    }

    /// <summary>Missing bounds default to the last 30 days ending today in the user's time zone.</summary>
    private async Task<(DateOnly From, DateOnly To)> ResolveRangeAsync(GetHealthSummaryQuery query, CancellationToken cancellationToken)
    {
        var timeZoneId = await timeZoneProvider.GetTimeZoneIdAsync(query.UserId, cancellationToken);
        var today = DateOnly.FromDateTime(HealthTime.LocalNow(timeProvider, timeZoneId));
        var to = query.To ?? today;
        var from = query.From ?? today.AddDays(1 - DefaultRangeDays);
        if (to < from || to.DayNumber - from.DayNumber >= MaxRangeDays)
            throw new ArgumentException($"Tarih aralığı en fazla {MaxRangeDays} gün olabilir.", nameof(query));
        return (from, to);
    }
}
