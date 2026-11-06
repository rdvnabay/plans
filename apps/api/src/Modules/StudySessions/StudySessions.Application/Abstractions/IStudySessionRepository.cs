using PersonalHub.BuildingBlocks.Domain.SharedKernel;
using PersonalHub.Domain.StudySessions;
using PersonalHub.Modules.StudySessions.Application.Contracts;

namespace PersonalHub.Modules.StudySessions.Application.Abstractions;

/// <summary>
/// Shared activity boundary for session use cases and module read models.
/// </summary>
public interface IStudySessionRepository
{
    Task<IEnumerable<StudySession>> GetAllAsync(string userId, CancellationToken cancellationToken = default);
    /// <summary>[fromUtc, toUtc) aralığındaki kayıtlar, eskiden yeniye.</summary>
    Task<IEnumerable<StudySession>> GetBetweenAsync(string userId, DateTime fromUtc, DateTime toUtc, CancellationToken cancellationToken = default);
    Task<IEnumerable<StudySession>> GetByModuleAsync(string userId, ModuleType moduleType, CancellationToken cancellationToken = default);
    Task<IEnumerable<StudySession>> GetByModuleSinceAsync(string userId, ModuleType moduleType, DateTime sinceUtc, CancellationToken cancellationToken = default);
    Task<StudySessionDashboardData> GetDashboardDataAsync(
        string userId,
        DateTime weekStartUtc,
        DateTime trendStartUtc,
        DateTime trendEndUtc,
        CancellationToken cancellationToken = default);
    Task<StudySession?> GetByIdAsync(StudySessionId id, string userId, CancellationToken cancellationToken = default);
    /// <summary>Bir alan kaydının (ör. spor seansı) günlükteki yansıması.</summary>
    Task<StudySession?> GetBySourceAsync(string userId, Guid sourceRecordId, CancellationToken cancellationToken = default);
    /// <summary>Kaydı ekler ama kaydetmez; yazım <c>IUnitOfWork</c> ile yapılır.</summary>
    void Add(StudySession session);
    /// <summary>İzlenen kaydı siler ama kaydetmez; yazım <c>IUnitOfWork</c> ile yapılır.</summary>
    void Remove(StudySession session);
    /// <summary>
    /// Kitabın verilen okuma turundaki günlük okuma kayıtları (SubjectId = kitap kimliği), eskiden yeniye.
    /// Kayıtlar izlenir: komut onları domain metoduyla değiştirir ve <c>IUnitOfWork</c> ile kaydeder.
    /// </summary>
    Task<List<StudySession>> GetReadingsAsync(string userId, string bookId, int readingCycleNumber, CancellationToken cancellationToken = default);
}
