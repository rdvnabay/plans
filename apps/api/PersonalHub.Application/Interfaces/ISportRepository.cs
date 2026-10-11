using PersonalHub.Domain.Entities;

namespace PersonalHub.Application.Interfaces;

public interface ISportRepository
{
    Task<IEnumerable<SportSession>> GetAllSessionsAsync(string userId, CancellationToken cancellationToken = default);
    Task<SportSession?> GetSessionByIdAsync(Guid id, string userId, CancellationToken cancellationToken = default);
    Task AddSessionAsync(SportSession session, CancellationToken cancellationToken = default);
    Task UpdateSessionAsync(SportSession session, CancellationToken cancellationToken = default);
    Task DeleteSessionAsync(Guid id, string userId, CancellationToken cancellationToken = default);

    Task<IEnumerable<PersonalRecord>> GetRecordsAsync(string userId, CancellationToken cancellationToken = default);
    Task AddRecordAsync(PersonalRecord record, CancellationToken cancellationToken = default);
    Task UpdateRecordAsync(PersonalRecord record, CancellationToken cancellationToken = default);
}
