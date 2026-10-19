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
    ITransactionRunner transactionRunner,
    TimeProvider timeProvider)
{
    public Task HandleAsync(DeleteReadingSessionCommand command, CancellationToken cancellationToken = default) =>
        transactionRunner.ExecuteAsync(async token =>
        {
            var book = await bookRepository.GetByIdAsync(command.BookId, command.UserId, token)
                ?? throw new KeyNotFoundException($"Book not found: {command.BookId}");
            var bookId = book.Id.ToString();
            var session = await sessionRepository.GetByIdAsync(command.SessionId, command.UserId, token);
            if (session is null || session.ModuleType != ModuleType.Library || !string.Equals(session.SubjectId, bookId, StringComparison.Ordinal))
                throw new KeyNotFoundException($"Reading session not found: {command.SessionId}");

            await sessionRepository.DeleteAsync(session.Id, command.UserId, token);
            if ((session.ReadingCycleNumber ?? 1) != book.ReadingCycleNumber) return;

            var latest = await sessionRepository.GetLatestReadingAsync(command.UserId, bookId, book.ReadingCycleNumber, token);
            book.RollBackProgress(latest?.EndPage ?? session.StartPage ?? 0, timeProvider.GetUtcNow().UtcDateTime);
            await bookRepository.UpdateAsync(book, token);
        }, cancellationToken);
}
