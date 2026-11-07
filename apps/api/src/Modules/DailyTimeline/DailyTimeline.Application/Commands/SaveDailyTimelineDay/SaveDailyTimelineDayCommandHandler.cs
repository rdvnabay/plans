using PersonalHub.BuildingBlocks.Application;
using PersonalHub.BuildingBlocks.Application.Exceptions;
using PersonalHub.Domain.Abstractions;
using PersonalHub.Domain.DailyTimeline;
using PersonalHub.Modules.DailyTimeline.Application.Abstractions;
using PersonalHub.Modules.DailyTimeline.Application.Contracts;
using PersonalHub.Modules.DailyTimeline.Contracts;
using PersonalHub.Modules.RecurringPlans.Contracts;

namespace PersonalHub.Modules.DailyTimeline.Application.Commands.SaveDailyTimelineDay;

internal sealed class SaveDailyTimelineDayCommandHandler(
    IDailyTimelineRepository repository,
    IDailyTimelineUnitOfWork unitOfWork,
    IRecurringPlanSchedule recurringPlans,
    TimeProvider timeProvider) : ICommandHandler<SaveDailyTimelineDayCommand, DailyTimelineDayDto>
{
    public async Task<DailyTimelineDayDto> HandleAsync(
        SaveDailyTimelineDayCommand command,
        CancellationToken cancellationToken = default)
    {
        var existing = await repository.GetAsync(command.UserId, command.Date, cancellationToken);
        if (command.ExpectedVersion is { } expected && (existing?.Version ?? 0) != expected)
        {
            throw new ConflictException("Gün başka bir cihazda değişti.");
        }

        var activities = command.Activities.Select(ToEntity).ToList();
        var now = timeProvider.GetUtcNow().UtcDateTime;
        var wake = PlanContentMapper.ParseTime(command.WakeTime);
        var sleep = PlanContentMapper.ParseTime(command.SleepTime);
        var isNew = existing is null;

        var day = existing ?? DailyTimelineDay.Create(
            DailyTimelineDayId.New(),
            command.UserId,
            command.Date,
            wake,
            sleep,
            activities,
            now);

        if (existing is not null)
        {
            day.Replace(wake, sleep, activities, now);
        }

        if (command.HandledRecurringPlanIds is { Count: > 0 } handled)
        {
            day.MarkRecurringHandled(handled);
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

        var occurrences = await recurringPlans.ListActiveOnAsync(command.UserId, command.Date, cancellationToken);

        return DailyTimelineDayContractMapper.ToDto(command.Date, day, occurrences)!;
    }

    private static DateTime? AsUtc(DateTime? value) => value?.Kind switch
    {
        null => null,
        DateTimeKind.Utc => value,
        DateTimeKind.Local => value.Value.ToUniversalTime(),
        _ => DateTime.SpecifyKind(value!.Value, DateTimeKind.Utc),
    };

    private static DailyTimelineActivity ToEntity(DailyTimelineActivityRequest request) =>
        DailyTimelineActivity.Create(
            new DailyTimelineActivityId(request.Id),
            PlanContentMapper.ToContent(request),
            ParseStatus(request.Status),
            request.PagesRead,
            request.RecurringPlanId);

    internal static DailyTimelineActivityStatus ParseStatus(string? status) =>
        string.Equals(status, nameof(DailyTimelineActivityStatus.Completed), StringComparison.OrdinalIgnoreCase)
            ? DailyTimelineActivityStatus.Completed
            : DailyTimelineActivityStatus.Planned;
}
