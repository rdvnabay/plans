using PersonalHub.Modules.Books.Application.Abstractions;
using PersonalHub.Modules.StudySessions.Contracts;
using PersonalHub.Modules.Users.Contracts;

namespace PersonalHub.Modules.Books.Infrastructure.Repositories;

internal sealed class SqlBooksActivityRepository(
    IBookReadingSessionStore readingSessionStore,
    IUserTimeZoneProvider timeZoneProvider) : IBooksActivityRepository
{
    public async Task<IReadOnlyList<BooksActivitySession>> GetLibrarySessionsAsync(
        string userId,
        CancellationToken cancellationToken = default)
    {
        var sessions = await readingSessionStore.GetLibrarySessionsAsync(
            userId,
            cancellationToken);

        return sessions.Select(ToContract).ToArray();
    }

    public async Task<IReadOnlyList<BooksActivitySession>> GetReadingSessionsAsync(
        string userId,
        Guid bookId,
        int readingCycleNumber,
        CancellationToken cancellationToken = default)
    {
        var sessions = await readingSessionStore.GetReadingSessionsAsync(
            userId,
            bookId.ToString(),
            readingCycleNumber,
            cancellationToken);

        return sessions.Select(ToContract).ToArray();
    }

    public async Task<BooksActivitySession?> GetReadingSessionAsync(
        Guid sessionId,
        string userId,
        Guid bookId,
        CancellationToken cancellationToken = default)
    {
        var session = await readingSessionStore.GetReadingSessionAsync(
            sessionId,
            userId,
            bookId.ToString(),
            cancellationToken);

        return session is null ? null : ToContract(session);
    }

    public void AddReadingSession(BooksActivitySession session)
    {
        var draft = new StudySessionActivityDraft(
            session.Id,
            session.UserId,
            StudySessionModule.Library,
            session.SubjectId,
            session.SubjectName,
            session.DurationMinutes,
            session.CreatedAt,
            StartPage: session.StartPage,
            EndPage: session.EndPage,
            ReadingCycleNumber: session.ReadingCycleNumber,
            Notes: session.Notes,
            PlanBlockId: session.PlanBlockId);

        readingSessionStore.AddReadingSession(draft);
    }

    public Task UpdateReadingSessionAsync(
        BooksActivitySession session,
        int startPage,
        int endPage,
        string? notes,
        DateTime updatedAt,
        Guid? planBlockId,
        CancellationToken cancellationToken = default) =>
        readingSessionStore.UpdateReadingSessionAsync(
            session.Id,
            startPage,
            endPage,
            notes,
            updatedAt,
            planBlockId,
            cancellationToken);

    public Task RemoveReadingSessionAsync(
        Guid sessionId,
        string userId,
        Guid bookId,
        CancellationToken cancellationToken = default) =>
        readingSessionStore.RemoveReadingSessionAsync(
            sessionId,
            userId,
            bookId.ToString(),
            cancellationToken);

    public Task<string> GetTimeZoneIdAsync(
        string userId,
        CancellationToken cancellationToken = default) =>
        timeZoneProvider.GetTimeZoneIdAsync(userId, cancellationToken);

    private static BooksActivitySession ToContract(StudySessionRecord session) => new(
        session.Id,
        session.UserId,
        session.SubjectId,
        session.SubjectName,
        session.DurationMinutes,
        session.StartPage,
        session.EndPage,
        session.ReadingCycleNumber,
        session.Notes,
        session.PlanBlockId,
        session.CreatedAt);
}
