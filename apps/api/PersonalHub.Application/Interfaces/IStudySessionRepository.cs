using PersonalHub.Domain.Entities;

namespace PersonalHub.Application.Interfaces;

public interface IStudySessionRepository
{
    Task<IEnumerable<StudySession>> GetAllAsync(string userId, CancellationToken cancellationToken = default);
    Task<StudySession?> GetByIdAsync(Guid id, string userId, CancellationToken cancellationToken = default);
    Task AddAsync(StudySession session, CancellationToken cancellationToken = default);
    Task UpdateAsync(StudySession session, string userId, CancellationToken cancellationToken = default);
    Task DeleteAsync(Guid id, string userId, CancellationToken cancellationToken = default);
}
