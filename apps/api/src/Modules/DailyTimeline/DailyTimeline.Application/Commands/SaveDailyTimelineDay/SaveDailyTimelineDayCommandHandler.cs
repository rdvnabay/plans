using PersonalHub.BuildingBlocks.Application;
using PersonalHub.BuildingBlocks.Application.Exceptions;
using PersonalHub.Domain.DailyTimeline;
using PersonalHub.Modules.DailyTimeline.Application.Abstractions;
using PersonalHub.Modules.DailyTimeline.Application.Contracts;
using PersonalHub.Modules.DailyTimeline.Application.Errors;

namespace PersonalHub.Modules.DailyTimeline.Application.Commands.SaveDailyTimelineDay;

internal sealed class SaveDailyTimelineDayCommandHandler(
    IDailyTimelineRepository repository,
    IUnitOfWork unitOfWork,
    TimeProvider timeProvider)
    : ICommandHandler<SaveDailyTimelineDayCommand>
{
    public async Task HandleAsync(
        SaveDailyTimelineDayCommand command,
        CancellationToken cancellationToken)
    {
        var userId = command.UserId.ToString();
        var existingDay = await repository.GetAsync(userId, command.Date, cancellationToken);

        if (command.ExpectedVersion is { } expectedVersion &&
            (existingDay?.Version ?? 0) != expectedVersion)
        {
            throw new UseCaseException(DailyTimelineErrors.DayVersionConflict);
        }

        var activities = command.Activities.Select(ToEntity).ToList();
        var now = timeProvider.GetUtcNow().UtcDateTime;
        var wakeTime = PlanContentMapper.ParseTime(command.WakeTime);
        var sleepTime = PlanContentMapper.ParseTime(command.SleepTime);
        var isNew = existingDay is null;

        var day = existingDay ?? DailyTimelineDay.Create(
            userId,
            command.Date,
            wakeTime,
            sleepTime,
            activities,
            now);

        if (existingDay is not null)
        {
            day.Replace(wakeTime, sleepTime, activities, now);
        }

        if (command.HandledRecurringPlanIds is { Count: > 0 } handledPlanIds)
        {
            day.MarkRecurringHandled(handledPlanIds);
        }

        if (command.Rituals is { } rituals)
        {
            day.SetRituals(
                AsUtc(rituals.StartedAt),
                AsUtc(rituals.ClosedAt),
                rituals.Mood,
                rituals.Note,
                now);
        }

        day.IncrementVersion();

        if (isNew)
        {
            repository.Add(day);
        }

        await unitOfWork.SaveChangesAsync(cancellationToken);
    }

    internal static DailyTimelineActivityStatus ParseStatus(string? status) =>
        string.Equals(
            status,
            nameof(DailyTimelineActivityStatus.Completed),
            StringComparison.OrdinalIgnoreCase)
            ? DailyTimelineActivityStatus.Completed
            : DailyTimelineActivityStatus.Planned;

    private static DailyTimelineActivity ToEntity(DailyTimelineActivityData activity) =>
        DailyTimelineActivity.Create(
            activity.Id,
            PlanContentMapper.ToContent(activity),
            ParseStatus(activity.Status),
            activity.PagesRead,
            activity.RecurringPlanId);

    private static DateTime? AsUtc(DateTime? value) => value?.Kind switch
    {
        null => null,
        DateTimeKind.Utc => value,
        DateTimeKind.Local => value.Value.ToUniversalTime(),
        _ => DateTime.SpecifyKind(value!.Value, DateTimeKind.Utc),
    };
}
