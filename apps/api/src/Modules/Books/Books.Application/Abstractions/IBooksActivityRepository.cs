namespace PersonalHub.Modules.Books.Application.Abstractions;

/// <summary>Books' narrow port to legacy Activity persistence; implementations share the same unit of work.</summary>
internal interface IBooksActivityRepository
{
    Task<IReadOnlyList<BooksActivitySession>> GetLibrarySessionsAsync(
        string userId,
        CancellationToken cancellationToken = default);

    Task<IReadOnlyList<BooksActivitySession>> GetReadingSessionsAsync(
        string userId,
        Guid bookId,
        int readingCycleNumber,
        CancellationToken cancellationToken = default);

    Task<BooksActivitySession?> GetReadingSessionAsync(
        Guid sessionId,
        string userId,
        Guid bookId,
        CancellationToken cancellationToken = default);

    void AddReadingSession(BooksActivitySession session);

    Task UpdateReadingSessionAsync(
        BooksActivitySession session,
        int startPage,
        int endPage,
        string? notes,
        DateTime updatedAt,
        Guid? planBlockId,
        CancellationToken cancellationToken = default);

    Task RemoveReadingSessionAsync(
        Guid sessionId,
        string userId,
        Guid bookId,
        CancellationToken cancellationToken = default);

    Task<string> GetTimeZoneIdAsync(
        string userId,
        CancellationToken cancellationToken = default);
}
