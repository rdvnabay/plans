using PersonalHub.Domain.Islam;

namespace PersonalHub.Modules.Islam.Application.Abstractions;

/// <summary>Kur'an okuma ilerlemesi. Yazımlar kaydedilmez; <c>IUnitOfWork</c> ile yazılır.</summary>
internal interface IQuranReadingProgressRepository
{
    Task<IReadOnlyList<QuranReadingProgressDay>> GetRangeAsync(string userId, DateOnly from, DateOnly to, CancellationToken cancellationToken = default);
    Task<IReadOnlyList<QuranReadingProgressDay>> GetAllAsync(string userId, CancellationToken cancellationToken = default);
    /// <summary>Günün kaydını izlenen halde yükler.</summary>
    Task<QuranReadingProgressDay?> GetByDateAsync(string userId, DateOnly date, CancellationToken cancellationToken = default);
    /// <summary>Kaydı izlenen halde yükler.</summary>
    Task<QuranReadingProgressDay?> GetByIdAsync(string userId, QuranReadingProgressDayId id, CancellationToken cancellationToken = default);
    void Add(QuranReadingProgressDay record);
    void Remove(QuranReadingProgressDay record);
}
