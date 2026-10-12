using PersonalHub.Domain.Entities;

namespace PersonalHub.Application.Interfaces;

public interface IPrayerTrackingRepository
{
    Task<IReadOnlyList<PrayerTrackingDay>> GetRangeAsync(
        string userId,
        DateOnly from,
        DateOnly to,
        CancellationToken cancellationToken = default);

    Task<PrayerTrackingDay?> GetByDateAsync(
        string userId,
        DateOnly date,
        CancellationToken cancellationToken = default);

    Task SaveAsync(PrayerTrackingDay day, bool isNew, CancellationToken cancellationToken = default);
}
