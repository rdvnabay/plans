using PersonalHub.Domain.DailyTimeline;

namespace PersonalHub.Modules.DailyTimeline.Application.Abstractions;

/// <summary>Read-only daily timeline access. Implementations must not track returned entities.</summary>
public interface IDailyTimelineReadRepository
{
    Task<DailyTimelineDay?> GetForReadAsync(
        string userId,
        DateOnly date,
        CancellationToken cancellationToken = default);
}
