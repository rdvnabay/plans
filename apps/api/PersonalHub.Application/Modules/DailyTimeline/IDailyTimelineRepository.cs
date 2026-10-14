using PersonalHub.Domain.Entities;

namespace PersonalHub.Application.Modules.DailyTimeline;

public interface IDailyTimelineRepository
{
    Task<DailyTimelineDay?> GetAsync(string userId, DateOnly date, CancellationToken cancellationToken = default);
    Task SaveAsync(DailyTimelineDay day, bool isNew, CancellationToken cancellationToken = default);
}
