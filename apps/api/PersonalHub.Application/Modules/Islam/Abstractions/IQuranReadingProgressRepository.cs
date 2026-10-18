using PersonalHub.Domain.Islam;

namespace PersonalHub.Application.Modules.Islam.Abstractions;

public interface IQuranReadingProgressRepository
{
    Task<IReadOnlyList<QuranReadingProgressDay>> GetRangeAsync(string userId, DateOnly from, DateOnly to, CancellationToken cancellationToken = default);
    Task<IReadOnlyList<QuranReadingProgressDay>> GetAllAsync(string userId, CancellationToken cancellationToken = default);
    Task<QuranReadingProgressDay?> GetByDateAsync(string userId, DateOnly date, CancellationToken cancellationToken = default);
    Task<QuranReadingProgressDay?> GetByIdAsync(string userId, Guid id, CancellationToken cancellationToken = default);
    Task AddAsync(QuranReadingProgressDay record, CancellationToken cancellationToken = default);
    Task SaveAsync(CancellationToken cancellationToken = default);
    Task DeleteAsync(QuranReadingProgressDay record, CancellationToken cancellationToken = default);
}
