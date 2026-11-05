using PersonalHub.Domain.DailyTimeline;

namespace PersonalHub.Modules.DailyTimeline.Application.Validation;

internal static class DailyTimelineActivityStatusRules
{
    internal static bool IsValid(string? status) =>
        status is null
        || status.Equals(nameof(DailyTimelineActivityStatus.Planned), StringComparison.OrdinalIgnoreCase)
        || status.Equals(nameof(DailyTimelineActivityStatus.Completed), StringComparison.OrdinalIgnoreCase);
}
