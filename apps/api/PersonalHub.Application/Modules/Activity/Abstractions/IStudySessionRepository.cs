using PersonalHub.Application.Modules.Activity.Contracts;
using PersonalHub.Domain.SharedKernel;
using PersonalHub.Domain.StudySessions;

namespace PersonalHub.Application.Modules.Activity.Abstractions;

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
    Task<StudySession?> GetByIdAsync(Guid id, string userId, CancellationToken cancellationToken = default);
    /// <summary>Bir alan kaydının (ör. spor seansı) günlükteki yansıması.</summary>
    Task<StudySession?> GetBySourceAsync(string userId, Guid sourceRecordId, CancellationToken cancellationToken = default);
    Task AddAsync(StudySession session, CancellationToken cancellationToken = default);
    /// <summary>Kaydı ekler ama kaydetmez; yazım <c>IUnitOfWork</c> ile yapılır.</summary>
    void Add(StudySession session);
    /// <summary>İzlenen kaydı siler ama kaydetmez; yazım <c>IUnitOfWork</c> ile yapılır.</summary>
    void Remove(StudySession session);
    /// <summary>Kitabın verilen okuma turundaki günlük okuma kayıtları (SubjectId = kitap kimliği), eskiden yeniye.</summary>
    Task<List<StudySession>> GetReadingsAsync(string userId, string bookId, int readingCycleNumber, CancellationToken cancellationToken = default);
    /// <summary>Kitabın verilen okuma turundaki en son günlük okuma kaydı (SubjectId = kitap kimliği).</summary>
    Task<StudySession?> GetLatestReadingAsync(string userId, string bookId, int readingCycleNumber, CancellationToken cancellationToken = default);
    Task UpdateAsync(StudySession session, string userId, CancellationToken cancellationToken = default);
    /// <summary>
    /// Kaydın düzeltilen zamanını ve süresini yazar; kayıt türüne göre dallanan
    /// <see cref="UpdateAsync"/> alana özel alanları (soru sayıları, sayfa aralığı) da yazdığı için ayrıdır.
    /// </summary>
    Task UpdateEntryAsync(StudySession session, string userId, CancellationToken cancellationToken = default);
    Task DeleteAsync(Guid id, string userId, CancellationToken cancellationToken = default);
}
