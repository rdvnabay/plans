using PersonalHub.Domain.Entities;
using PersonalHub.Domain.Enums;

namespace PersonalHub.Application.Modules.Activity;

/// <summary>
/// Shared activity boundary for session use cases and module read models.
/// </summary>
public interface IStudySessionRepository
{
    Task<IEnumerable<StudySession>> GetAllAsync(string userId, CancellationToken cancellationToken = default);
    Task<IEnumerable<StudySession>> GetByModuleAsync(string userId, ModuleType moduleType, CancellationToken cancellationToken = default);
    Task<StudySession?> GetByIdAsync(Guid id, string userId, CancellationToken cancellationToken = default);
    Task AddAsync(StudySession session, CancellationToken cancellationToken = default);
    Task UpdateAsync(StudySession session, string userId, CancellationToken cancellationToken = default);
    Task DeleteAsync(Guid id, string userId, CancellationToken cancellationToken = default);
}
