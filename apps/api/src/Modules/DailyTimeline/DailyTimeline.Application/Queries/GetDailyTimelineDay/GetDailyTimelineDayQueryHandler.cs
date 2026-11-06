using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Domain.Abstractions;
using PersonalHub.Modules.DailyTimeline.Application.Contracts;
using PersonalHub.Modules.DailyTimeline.Contracts;
using PersonalHub.Modules.RecurringPlans.Contracts;

namespace PersonalHub.Modules.DailyTimeline.Application.Queries.GetDailyTimelineDay;

internal sealed class GetDailyTimelineDayQueryHandler(
    IDailyTimelineRepository repository,
    IRecurringPlanSchedule recurringPlans) : IQueryHandler<GetDailyTimelineDayQuery, DailyTimelineDayDto?>
{
    public async Task<DailyTimelineDayDto?> HandleAsync(
        GetDailyTimelineDayQuery query,
        CancellationToken cancellationToken = default)
    {
        var day = await repository.GetAsync(query.UserId, query.Date, cancellationToken);
        var occurrences = await recurringPlans.ListActiveOnAsync(query.UserId, query.Date, cancellationToken);

        return DailyTimelineDayContractMapper.ToDto(query.Date, day, occurrences);
    }
}
