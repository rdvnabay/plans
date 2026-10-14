using System.Globalization;
using PersonalHub.Domain.Entities;
using PersonalHub.Domain.Enums;
using PersonalHub.Application.Modules.DailyTimeline.Queries;

namespace PersonalHub.Application.Modules.DailyTimeline.Commands;

public sealed class SaveDailyTimelineDayCommandHandler(
    IDailyTimelineRepository repository,
    TimeProvider timeProvider)
{
    public async Task<DailyTimelineDayDto> HandleAsync(
        string userId,
        DateOnly date,
        SaveDailyTimelineDayRequest request,
        CancellationToken cancellationToken = default)
    {
        var existing = await repository.GetAsync(userId, date, cancellationToken);
        var activities = request.Activities.Select(ToEntity).ToList();
        var isNew = existing is null;
        var day = existing ?? DailyTimelineDay.Create(
            userId,
            date,
            ParseTime(request.WakeTime),
            ParseTime(request.SleepTime),
            activities,
            timeProvider.GetUtcNow().UtcDateTime);

        if (existing is not null)
        {
            day.Replace(
                ParseTime(request.WakeTime),
                ParseTime(request.SleepTime),
                activities,
                timeProvider.GetUtcNow().UtcDateTime);
        }

        await repository.SaveAsync(day, isNew, cancellationToken);
        return GetDailyTimelineDayQueryHandler.ToDto(day);
    }

    private static DailyTimelineActivity ToEntity(DailyTimelineActivityRequest request) => DailyTimelineActivity.Create(
        request.Id,
        request.Title,
        Enum.Parse<DailyTimelineActivityType>(request.Type, ignoreCase: true),
        ParseTime(request.Start),
        ParseTime(request.End),
        request.Note,
        request.LinkedBookId,
        request.LinkedBookTitle,
        request.SourceRecordId,
        request.SourceModuleKey,
        string.Equals(request.Status, "completed", StringComparison.OrdinalIgnoreCase)
            ? DailyTimelineActivityStatus.Completed
            : DailyTimelineActivityStatus.Planned,
        request.PagesRead);

    private static TimeOnly ParseTime(string value) => TimeOnly.ParseExact(value, "HH:mm", CultureInfo.InvariantCulture);
}
