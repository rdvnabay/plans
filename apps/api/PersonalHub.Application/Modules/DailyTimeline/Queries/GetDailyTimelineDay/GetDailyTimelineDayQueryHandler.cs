using PersonalHub.Application.Modules.DailyTimeline.Abstractions;
using PersonalHub.Application.Modules.DailyTimeline.Contracts;
using PersonalHub.Application.Modules.RecurringPlans.Abstractions;

namespace PersonalHub.Application.Modules.DailyTimeline.Queries.GetDailyTimelineDay;

public sealed class GetDailyTimelineDayQueryHandler(
    IDailyTimelineRepository repository,
    IRecurringPlanRepository recurringPlans)
{
    /// <summary>Kayıtlı gün + o gün geçerli tekrar örnekleri. İkisi de yoksa null.</summary>
    public async Task<DailyTimelineDayDto?> HandleAsync(string userId, DateOnly date, CancellationToken cancellationToken = default)
    {
        var day = await repository.GetAsync(userId, date, cancellationToken);
        var rules = await recurringPlans.ListActiveOnAsync(userId, date, cancellationToken);
        return DailyTimelineDayContractMapper.ToDto(date, day, rules);
    }
}
