using PersonalHub.Modules.DailyTimeline.Contracts;

namespace PersonalHub.Modules.DailyTimeline.Application.Commands.AddDailyTimelineActivity;

public sealed record AddDailyTimelineActivityResult(Guid ActivityId, DailyTimelineDayDto Day);
