using PersonalHub.Modules.DailyTimeline.Domain.Abstractions;
using PersonalHub.Modules.DailyTimeline.Application.Contracts;
using PersonalHub.Modules.DailyTimeline.Contracts;
using PersonalHub.Modules.RecurringPlans.Contracts;

namespace PersonalHub.Modules.DailyTimeline.Application.Queries.GetDailyTimelineDay;

public sealed class GetDailyTimelineDayQueryHandler
{
    private readonly IDailyTimelineRepository _repository;
    private readonly IRecurringPlanSchedule _recurringPlans;

    internal GetDailyTimelineDayQueryHandler(
        IDailyTimelineRepository repository,
        IRecurringPlanSchedule recurringPlans)
    {
        _repository = repository;
        _recurringPlans = recurringPlans;
    }

    /// <summary>Kayıtlı gün + o gün geçerli tekrar örnekleri. İkisi de yoksa null.</summary>
    public async Task<DailyTimelineDayDto?> HandleAsync(
        string userId,
        DateOnly date,
        CancellationToken cancellationToken = default)
    {
        var day = await _repository.GetAsync(userId, date, cancellationToken);
        var occurrences = await _recurringPlans.ListActiveOnAsync(userId, date, cancellationToken);

        return DailyTimelineDayContractMapper.ToDto(date, day, occurrences);
    }
}
