using PersonalHub.Domain.DailyTimeline;

namespace PersonalHub.Domain.Abstractions;

/// <summary>Günlük zaman akışı aggregate deposu. Yazımlar <c>IUnitOfWork</c> ile kaydedilir.</summary>
internal interface IDailyTimelineRepository
{
    Task<DailyTimelineDay?> GetAsync(string userId, DateOnly date, CancellationToken cancellationToken = default);
    void Add(DailyTimelineDay day);
}
