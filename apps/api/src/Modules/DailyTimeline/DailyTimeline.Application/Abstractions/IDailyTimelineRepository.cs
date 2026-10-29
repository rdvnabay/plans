using PersonalHub.Domain.DailyTimeline;

namespace PersonalHub.Modules.DailyTimeline.Application.Abstractions;

/// <summary>Günlük zaman akışı. Yazımlar kaydedilmez; <c>IUnitOfWork</c> ile kaydedilir.</summary>
public interface IDailyTimelineRepository
{
    Task<DailyTimelineDay?> GetAsync(string userId, DateOnly date, CancellationToken cancellationToken = default);
    void Add(DailyTimelineDay day);
}
