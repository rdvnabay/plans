using PersonalHub.Domain.Islam;

namespace PersonalHub.Modules.Islam.Application.Abstractions;

/// <summary>Günlük namaz takibi. Yazımlar kaydedilmez; <c>IUnitOfWork</c> ile yazılır.</summary>
internal interface IPrayerTrackingRepository
{
    Task<IReadOnlyList<PrayerTrackingDay>> GetRangeAsync(
        string userId,
        DateOnly from,
        DateOnly to,
        CancellationToken cancellationToken = default);

    /// <summary>Günü izlenen halde yükler; değişiklik <c>IUnitOfWork</c> ile yazılır.</summary>
    Task<PrayerTrackingDay?> GetByDateAsync(
        string userId,
        DateOnly date,
        CancellationToken cancellationToken = default);

    void Add(PrayerTrackingDay day);
}
