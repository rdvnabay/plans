using System.Globalization;
using PersonalHub.Domain.Entities;

namespace PersonalHub.Application.Modules.DailyTimeline.Queries;

public sealed class GetDailyTimelineDayQueryHandler(IDailyTimelineRepository repository)
{
    public async Task<DailyTimelineDayDto?> HandleAsync(string userId, DateOnly date, CancellationToken cancellationToken = default)
    {
        var day = await repository.GetAsync(userId, date, cancellationToken);
        return day is null ? null : ToDto(day);
    }

    internal static DailyTimelineDayDto ToDto(DailyTimelineDay day) => new(
        day.Date,
        day.WakeTime.ToString("HH:mm", CultureInfo.InvariantCulture),
        day.SleepTime.ToString("HH:mm", CultureInfo.InvariantCulture),
        day.Activities.Select(activity => new DailyTimelineActivityDto(
            activity.Id,
            activity.Title,
            activity.Type.ToString().ToLowerInvariant(),
            activity.Start.ToString("HH:mm", CultureInfo.InvariantCulture),
            activity.End.ToString("HH:mm", CultureInfo.InvariantCulture),
            activity.Note ?? string.Empty,
            activity.LinkedBookId,
            activity.LinkedBookTitle,
            activity.SourceRecordId,
            activity.SourceModuleKey,
            activity.Status.ToString().ToLowerInvariant(),
            activity.PagesRead)).ToList(),
        day.UpdatedAt);
}
