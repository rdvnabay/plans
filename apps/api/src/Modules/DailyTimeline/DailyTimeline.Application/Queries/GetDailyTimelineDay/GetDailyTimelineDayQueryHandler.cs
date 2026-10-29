using PersonalHub.Modules.DailyTimeline.Application.Abstractions;
using PersonalHub.Modules.DailyTimeline.Application.Contracts;
using PersonalHub.Modules.DailyTimeline.Contracts;
using PersonalHub.Modules.RecurringPlans.Contracts;

namespace PersonalHub.Modules.DailyTimeline.Application.Queries.GetDailyTimelineDay;

public sealed class GetDailyTimelineDayQueryHandler(
    IDailyTimelineRepository repository,
    IRecurringPlanSchedule recurringPlans)
{
    /// <summary>Kayıtlı gün + o gün geçerli tekrar örnekleri. İkisi de yoksa null.</summary>
    public async Task<DailyTimelineDayDto?> HandleAsync(string userId, DateOnly date, CancellationToken cancellationToken = default)
    {
        var day = await repository.GetAsync(userId, date, cancellationToken);
        var occurrences = await recurringPlans.ListActiveOnAsync(userId, date, cancellationToken);
        return DailyTimelineDayContractMapper.ToDto(date, day, occurrences);
    }
}
