using PersonalHub.Application.Abstractions;
using PersonalHub.Application.Modules.Activity.Abstractions;
using PersonalHub.Application.Modules.Books.Abstractions;
using PersonalHub.Domain.SharedKernel;

namespace PersonalHub.Application.Modules.Books.Commands.DeleteReadingSession;

/// <summary>
/// Kitabın bir günlük okuma kaydını siler. Kayıt kitabın güncel okuma turundaysa kalınan sayfa, kalan en son
/// kayda (hiç kalmadıysa silinen kaydın başladığı sayfaya) geri çekilir.
/// </summary>
public sealed class DeleteReadingSessionCommandHandler(
    IBookRepository bookRepository,
    IStudySessionRepository sessionRepository,
    IUnitOfWork unitOfWork,
    TimeProvider timeProvider)
{
    public async Task HandleAsync(DeleteReadingSessionCommand command, CancellationToken cancellationToken = default)
    {
        var book = await bookRepository.GetByIdAsync(command.BookId, command.UserId, cancellationToken)
            ?? throw new KeyNotFoundException($"Book not found: {command.BookId}");
        var bookId = book.Id.ToString();
        var session = await sessionRepository.GetByIdAsync(command.SessionId, command.UserId, cancellationToken);
        if (session is null || session.ModuleType != ModuleType.Library || !string.Equals(session.SubjectId, bookId, StringComparison.Ordinal))
            throw new KeyNotFoundException($"Reading session not found: {command.SessionId}");

        sessionRepository.Remove(session);
        if ((session.ReadingCycleNumber ?? 1) == book.ReadingCycleNumber)
        {
            // The removal is saved only at the end, so the query still returns the removed record; skip it.
            var readings = await sessionRepository.GetReadingsAsync(command.UserId, bookId, book.ReadingCycleNumber, cancellationToken);
            var latest = readings.LastOrDefault(reading => reading.Id != session.Id);
            book.RollBackProgress(latest?.EndPage ?? session.StartPage ?? 0, timeProvider.GetUtcNow().UtcDateTime);
        }

        await unitOfWork.SaveChangesAsync(cancellationToken);
    }
}
