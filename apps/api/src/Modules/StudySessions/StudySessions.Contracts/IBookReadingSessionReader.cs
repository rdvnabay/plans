namespace PersonalHub.Modules.StudySessions.Contracts;

/// <summary>
/// Read-only access to a book's reading entries for a specific reading cycle.
/// </summary>
public interface IBookReadingSessionReader
{
    Task<IReadOnlyList<StudySessionActivity>> GetReadingsAsync(
        string userId,
        string bookId,
        int readingCycleNumber,
        CancellationToken cancellationToken = default);
}
