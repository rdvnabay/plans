using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Modules.DailyTimeline.Application.Abstractions;
using PersonalHub.Modules.DailyTimeline.Application.Contracts;
using PersonalHub.Modules.RecurringPlans.Contracts;

namespace PersonalHub.Modules.DailyTimeline.Application.Queries.GetDailyTimelineDay;

internal sealed class GetDailyTimelineDayQueryHandler(
    IDailyTimelineReadRepository repository,
    IRecurringPlanSchedule recurringPlans)
    : IQueryHandler<GetDailyTimelineDayQuery, GetDailyTimelineDayResponse>
{
    public async Task<GetDailyTimelineDayResponse> HandleAsync(
        GetDailyTimelineDayQuery query,
        CancellationToken cancellationToken)
    {
        var userId = query.UserId.ToString();
        var day = await repository.GetForReadAsync(userId, query.Date, cancellationToken);
        var occurrences = await recurringPlans.ListActiveOnAsync(
            userId,
            query.Date,
            cancellationToken);

        var response = DailyTimelineDayContractMapper.ToDto(
            query.Date,
            day,
            occurrences);

        return new GetDailyTimelineDayResponse(response);
    }
}
