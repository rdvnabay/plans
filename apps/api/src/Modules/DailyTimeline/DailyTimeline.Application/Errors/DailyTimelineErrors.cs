using PersonalHub.BuildingBlocks.Application;

namespace PersonalHub.Modules.DailyTimeline.Application.Errors;

internal static class DailyTimelineErrors
{
    public static readonly Error ActivityNotFound = new(
        "DailyTimeline.Activity.NotFound",
        "The requested daily timeline activity was not found.",
        ErrorType.NotFound);

    public static readonly Error DayVersionConflict = new(
        "DailyTimeline.Day.VersionConflict",
        "The daily timeline day has changed since it was last read.",
        ErrorType.Conflict);
}
