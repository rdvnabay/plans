using PersonalHub.Domain.StudySessions;

namespace PersonalHub.Modules.StudySessions.Application.Abstractions;

/// <summary>
/// Günlük oturumlarının modül portu. Kalıcı yazım <c>IUnitOfWork</c> ile yapılır; günlük planlama
/// görünümlerinin geniş okuma ihtiyaçları Activity tarafındaki portta kalır.
/// </summary>
public interface IStudySessionStore
{
    Task<IEnumerable<StudySession>> GetAllAsync(string userId, CancellationToken cancellationToken = default);
    /// <summary>[fromUtc, toUtc) aralığındaki kayıtlar, eskiden yeniye.</summary>
    Task<IEnumerable<StudySession>> GetBetweenAsync(string userId, DateTime fromUtc, DateTime toUtc, CancellationToken cancellationToken = default);
    Task<StudySession?> GetByIdAsync(StudySessionId id, string userId, CancellationToken cancellationToken = default);
    /// <summary>Kaydı ekler ama kaydetmez; yazım <c>IUnitOfWork</c> ile yapılır.</summary>
    void Add(StudySession session);
    /// <summary>İzlenen kaydı siler ama kaydetmez; yazım <c>IUnitOfWork</c> ile yapılır.</summary>
    void Remove(StudySession session);
}
