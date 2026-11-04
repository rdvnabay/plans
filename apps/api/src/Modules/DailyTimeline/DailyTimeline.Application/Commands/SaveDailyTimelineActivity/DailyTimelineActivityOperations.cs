using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Domain.DailyTimeline;
using PersonalHub.Modules.DailyTimeline.Application.Abstractions;
using PersonalHub.Modules.DailyTimeline.Application.Contracts;
using PersonalHub.Modules.RecurringPlans.Contracts;

namespace PersonalHub.Modules.DailyTimeline.Application.Commands.SaveDailyTimelineActivity;

/// <summary>
/// Activity use case'lerinin ortak persistence ve tekrar örneği işlemleri.
/// İş kararları ilgili command handler'larında kalır.
/// </summary>
internal sealed class DailyTimelineActivityOperations(
    IDailyTimelineRepository repository,
    IUnitOfWork unitOfWork,
    IRecurringPlanSchedule recurringPlans,
    TimeProvider timeProvider)
{
    internal async Task<(DailyTimelineDay Day, bool IsNew, DateTime Now)> LoadAsync(
        Guid userId,
        DateOnly date,
        CancellationToken cancellationToken)
    {
        var userKey = userId.ToString();
        var now = timeProvider.GetUtcNow().UtcDateTime;
        var existing = await repository.GetAsync(userKey, date, cancellationToken);

        return (
            existing ?? DailyTimelineDay.CreateEmpty(userKey, date, now),
            existing is null,
            now);
    }

    internal async Task<DailyTimelineActivity?> FindPendingInstanceAsync(
        Guid userId,
        DateOnly date,
        DailyTimelineDay day,
        Guid activityId,
        CancellationToken cancellationToken)
    {
        var occurrences = await recurringPlans.ListActiveOnAsync(
            userId.ToString(),
            date,
            cancellationToken);

        return DailyTimelineDayContractMapper
            .PendingInstances(date, day, occurrences)
            .FirstOrDefault(activity => activity.Id == activityId);
    }

    internal async Task SaveAsync(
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
    }
}
