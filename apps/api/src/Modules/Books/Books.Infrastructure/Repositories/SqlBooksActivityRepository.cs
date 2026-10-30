using Microsoft.EntityFrameworkCore;
using PersonalHub.BuildingBlocks.Domain.SharedKernel;
using PersonalHub.Domain.StudySessions;
using PersonalHub.Infrastructure.Data;
using PersonalHub.Modules.Books.Application.Abstractions;
using PersonalHub.Modules.Users.Contracts;

namespace PersonalHub.Modules.Books.Infrastructure.Repositories;

internal sealed class SqlBooksActivityRepository(
    PersonalHubDbContext context,
    IUserTimeZoneProvider timeZoneProvider) : IBooksActivityRepository
{
    public async Task<IReadOnlyList<BooksActivitySession>> GetLibrarySessionsAsync(string userId, CancellationToken cancellationToken = default)
    {
        var sessions = await context.StudySessions.AsNoTracking()
            .Where(session => session.UserId == userId && session.ModuleType == ModuleType.Library)
            .OrderByDescending(session => session.CreatedAt)
            .ToListAsync(cancellationToken);
        return sessions.Select(ToContract).ToArray();
    }

    public async Task<IReadOnlyList<BooksActivitySession>> GetReadingSessionsAsync(
        string userId, Guid bookId, int readingCycleNumber, CancellationToken cancellationToken = default)
    {
        var sessions = await context.StudySessions.AsNoTracking()
            .Where(session => session.UserId == userId
                && session.ModuleType == ModuleType.Library
                && session.SubjectId == bookId.ToString()
                && (session.ReadingCycleNumber ?? 1) == readingCycleNumber)
            .OrderBy(session => session.CreatedAt)
            .ToListAsync(cancellationToken);
        return sessions.Select(ToContract).ToArray();
    }

    public async Task<BooksActivitySession?> GetReadingSessionAsync(Guid sessionId, string userId, Guid bookId, CancellationToken cancellationToken = default)
    {
        var session = await context.StudySessions.AsNoTracking()
            .FirstOrDefaultAsync(item => item.Id == sessionId
                && item.UserId == userId
                && item.ModuleType == ModuleType.Library
                && item.SubjectId == bookId.ToString(), cancellationToken);
        return session is null ? null : ToContract(session);
    }

    public void AddReadingSession(BooksActivitySession session) => context.StudySessions.Add(new StudySession
    {
        Id = session.Id,
        UserId = session.UserId,
        ModuleType = ModuleType.Library,
        SubjectId = session.SubjectId,
        SubjectName = session.SubjectName,
        DurationMinutes = session.DurationMinutes,
        StartPage = session.StartPage,
        EndPage = session.EndPage,
        ReadingCycleNumber = session.ReadingCycleNumber,
        Notes = session.Notes,
        PlanBlockId = session.PlanBlockId,
        CreatedAt = session.CreatedAt
    });

    public async Task UpdateReadingSessionAsync(
        BooksActivitySession session, int startPage, int endPage, string? notes, DateTime updatedAt, Guid? planBlockId,
        CancellationToken cancellationToken = default)
    {
        var entity = await context.StudySessions.FirstAsync(item => item.Id == session.Id, cancellationToken);
        entity.UpdateReadingProgress(startPage, endPage, notes, updatedAt);
        entity.PlanBlockId ??= planBlockId;
    }

    public async Task RemoveReadingSessionAsync(Guid sessionId, string userId, Guid bookId, CancellationToken cancellationToken = default)
    {
        var entity = await context.StudySessions.FirstAsync(session => session.Id == sessionId
            && session.UserId == userId
            && session.ModuleType == ModuleType.Library
            && session.SubjectId == bookId.ToString(), cancellationToken);
        context.StudySessions.Remove(entity);
    }

    public Task<string> GetTimeZoneIdAsync(string userId, CancellationToken cancellationToken = default) =>
        timeZoneProvider.GetTimeZoneIdAsync(userId, cancellationToken);

    private static BooksActivitySession ToContract(StudySession session) => new(
        session.Id, session.UserId, session.SubjectId, session.SubjectName, session.DurationMinutes,
        session.StartPage, session.EndPage, session.ReadingCycleNumber, session.Notes, session.PlanBlockId, session.CreatedAt);
}
