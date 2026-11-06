using PersonalHub.Domain.Sports;

namespace PersonalHub.Modules.Sports.Application.Abstractions;

/// <summary>Spor seansları ve kişisel rekorlar. Yazımlar kaydedilmez; <c>IUnitOfWork</c> ile yazılır.</summary>
internal interface ISportRepository
{
    Task<IEnumerable<SportSession>> GetAllSessionsAsync(
        string userId,
        CancellationToken cancellationToken = default);

    Task<SportSession?> GetSessionByIdAsync(
        SportSessionId id,
        string userId,
        CancellationToken cancellationToken = default);

    void AddSession(SportSession session);

    void RemoveSession(SportSession session);

    Task<IEnumerable<PersonalRecord>> GetRecordsAsync(
        string userId,
        CancellationToken cancellationToken = default);

    /// <summary>Branşın en uzun mesafe rekoru; değiştirilirse <c>IUnitOfWork</c> ile yazılır.</summary>
    Task<PersonalRecord?> GetDistanceRecordAsync(
        string userId,
        string branch,
        CancellationToken cancellationToken = default);

    void AddRecord(PersonalRecord record);
}
