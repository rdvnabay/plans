using PersonalHub.Modules.DailyTimeline.Application.Commands.SaveDailyTimelineActivity;
using PersonalHub.Modules.DailyTimeline.Application.Commands.SaveDailyTimelineDay;
using PersonalHub.Modules.DailyTimeline.Api.Contracts;
using PersonalHub.Modules.DailyTimeline.Application.Contracts;

namespace PersonalHub.Modules.DailyTimeline.Api;

/// <summary>
/// Maps HTTP request contracts into Application-owned use case messages.
/// </summary>
internal static class DailyTimelineCommandMapper
{
    internal static SaveDailyTimelineDayCommand ToCommand(
        Guid userId,
        DateOnly date,
        SaveDailyTimelineDayRequest request) =>
        new(
            userId,
            date,
            request.WakeTime,
            request.SleepTime,
            request.Activities.Select(ToData).ToArray(),
            request.HandledRecurringPlanIds,
            request.ExpectedVersion,
            request.Rituals is null ? null : ToData(request.Rituals));

    internal static AddDailyTimelineActivityCommand ToAddCommand(
        Guid userId,
        DateOnly date,
        SaveDailyTimelineActivityRequest request) =>
        new(userId, date, ToData(request));

    internal static UpdateDailyTimelineActivityCommand ToUpdateCommand(
        Guid userId,
        DateOnly date,
        Guid activityId,
        SaveDailyTimelineActivityRequest request) =>
        new(userId, date, activityId, ToData(request));

    private static DailyTimelineActivityData ToData(DailyTimelineActivityRequest request) =>
        new(
            request.Id,
            request.Title,
            request.Type,
            request.Start,
            request.End,
            request.Note,
            request.LinkedBookId,
            request.LinkedBookTitle,
            request.SourceRecordId,
            request.SourceModuleKey,
            request.Status,
            request.PagesRead,
            request.SourceLabel,
            request.ExamType,
            request.TargetUnit,
            request.TargetValue,
            request.Category,
            request.RecurringPlanId);

    private static DailyTimelineActivityData ToData(SaveDailyTimelineActivityRequest request) =>
        new(
            Guid.Empty,
            request.Title,
            request.Type,
            request.Start,
            request.End,
            request.Note,
            request.LinkedBookId,
            request.LinkedBookTitle,
            request.SourceRecordId,
            request.SourceModuleKey,
            request.Status,
            request.PagesRead,
            request.SourceLabel,
            request.ExamType,
            request.TargetUnit,
            request.TargetValue,
            request.Category);

    private static DayRitualsData ToData(DayRitualsRequest request) =>
        new(request.StartedAt, request.ClosedAt, request.Mood, request.Note);
}
