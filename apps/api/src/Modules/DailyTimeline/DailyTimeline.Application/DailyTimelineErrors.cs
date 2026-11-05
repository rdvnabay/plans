using PersonalHub.BuildingBlocks.Application;

namespace PersonalHub.Modules.DailyTimeline.Application;

/// <summary>DailyTimeline modülünün kararlı hata kodları.</summary>
public static class DailyTimelineErrors
{
    public static readonly Error ActivityNotFound =
        new("DailyTimeline.Activity.NotFound", "The daily timeline activity was not found.", ErrorType.NotFound);
}
