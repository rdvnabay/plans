using PersonalHub.Domain.Abstractions;
using PersonalHub.Domain.DailyTimeline;
using PersonalHub.Modules.DailyTimeline.Application.Abstractions;
using PersonalHub.Modules.DailyTimeline.Application.Contracts;
using PersonalHub.Modules.DailyTimeline.Contracts;
using PersonalHub.Modules.RecurringPlans.Contracts;

namespace PersonalHub.Modules.DailyTimeline.Application.Internal;

internal sealed class DailyTimelineDayOperations(
    IDailyTimelineRepository repository,
    IDailyTimelineUnitOfWork unitOfWork,
    IRecurringPlanSchedule recurringPlans,
    TimeProvider timeProvider)
{
    public async Task<(DailyTimelineDay Day, bool IsNew, DateTime Now)> LoadAsync(
        string userId,
        DateOnly date,
        CancellationToken cancellationToken)
    {
        var now = timeProvider.GetUtcNow().UtcDateTime;
        var existing = await repository.GetAsync(userId, date, cancellationToken);

        return (
            existing ?? DailyTimelineDay.CreateEmpty(DailyTimelineDayId.New(), userId, date, now),
            existing is null,
            now);
    }

    public async Task<DailyTimelineActivity?> FindPendingInstanceAsync(
        string userId,
        DateOnly date,
        DailyTimelineDay day,
        Guid activityId,
        CancellationToken cancellationToken)
    {
        var occurrences = await recurringPlans.ListActiveOnAsync(userId, date, cancellationToken);
        var typedActivityId = new DailyTimelineActivityId(activityId);

        return DailyTimelineDayContractMapper.PendingInstances(date, day, occurrences)
            .FirstOrDefault(activity => activity.Id == typedActivityId);
    }

    public async Task<DailyTimelineDayDto> SaveAsync(
        string userId,
        DateOnly date,
        DailyTimelineDay day,
        bool isNew,
        CancellationToken cancellationToken)
    {
        day.IncrementVersion();

        if (isNew)
        {
            repository.Add(day);
        }

        await unitOfWork.SaveChangesAsync(cancellationToken);

        var occurrences = await recurringPlans.ListActiveOnAsync(userId, date, cancellationToken);

        return DailyTimelineDayContractMapper.ToDto(date, day, occurrences)!;
    }
}
