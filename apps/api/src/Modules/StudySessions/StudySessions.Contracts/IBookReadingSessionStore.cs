namespace PersonalHub.Modules.StudySessions.Contracts;

/// <summary>Read/write boundary for book reading activity, owned by the StudySessions module.</summary>
public interface IBookReadingSessionStore
{
    Task<IReadOnlyList<StudySessionRecord>> GetLibrarySessionsAsync(
        string userId,
        CancellationToken cancellationToken = default);

    Task<IReadOnlyList<StudySessionRecord>> GetReadingSessionsAsync(
        string userId,
        string bookId,
        int readingCycleNumber,
        CancellationToken cancellationToken = default);

    Task<StudySessionRecord?> GetReadingSessionAsync(
        Guid sessionId,
        string userId,
        string bookId,
        CancellationToken cancellationToken = default);

    void AddReadingSession(StudySessionActivityDraft session);

    Task UpdateReadingSessionAsync(
        Guid sessionId,
        int startPage,
        int endPage,
        string? notes,
        DateTime updatedAt,
        Guid? planBlockId,
        CancellationToken cancellationToken = default);

    Task RemoveReadingSessionAsync(
        Guid sessionId,
        string userId,
        string bookId,
        CancellationToken cancellationToken = default);
}
