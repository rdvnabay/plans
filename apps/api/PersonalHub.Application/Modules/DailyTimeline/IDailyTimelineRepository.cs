using PersonalHub.Domain.Entities;

namespace PersonalHub.Application.Modules.DailyTimeline;

public interface IDailyTimelineRepository
{
    Task<DailyTimelineDay?> GetAsync(string userId, DateOnly date, CancellationToken cancellationToken = default);
    /// <summary>Günü ekler (yeniyse) ve aynı birimdeki tüm bekleyen değişiklikleri yazar.</summary>
    Task SaveAsync(DailyTimelineDay day, bool isNew, CancellationToken cancellationToken = default);
}
