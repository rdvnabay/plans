using PersonalHub.Application.Modules.Health.Contracts;
using PersonalHub.Domain.Entities;

namespace PersonalHub.Application.Modules.Health.Queries.GetHealthSummary;

public sealed class GetHealthSummaryQueryHandler(
    IHealthSummaryReader reader,
    TimeProvider timeProvider)
{
    private const int DefaultRangeDays = 30;
    private const int MaxRangeDays = 367;
    private const int RecentWeightLimit = 100;

    public async Task<HealthSummaryDto> HandleAsync(GetHealthSummaryQuery query, CancellationToken cancellationToken = default)
    {
        var (from, to) = ResolveRange(query);
        var steps = await reader.GetStepsAsync(query.UserId, from, to, cancellationToken);
        var weights = await reader.GetRecentWeightsAsync(query.UserId, RecentWeightLimit, cancellationToken);
        var stepGoal = await reader.GetStepGoalAsync(query.UserId, cancellationToken) ?? HealthSettings.DefaultStepGoal;
        return new HealthSummaryDto(steps, weights, stepGoal);
    }

    /// <summary>Missing bounds default to the last 30 days ending today on the server clock.</summary>
    private (DateOnly From, DateOnly To) ResolveRange(GetHealthSummaryQuery query)
    {
        var today = DateOnly.FromDateTime(timeProvider.GetLocalNow().DateTime);
        var to = query.To ?? today;
        var from = query.From ?? today.AddDays(1 - DefaultRangeDays);
        if (to < from || to.DayNumber - from.DayNumber >= MaxRangeDays)
            throw new ArgumentException($"Tarih aralığı en fazla {MaxRangeDays} gün olabilir.", nameof(query));
        return (from, to);
    }
}
