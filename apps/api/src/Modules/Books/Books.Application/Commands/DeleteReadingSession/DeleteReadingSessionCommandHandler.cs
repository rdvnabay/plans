using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Domain.Books;
using PersonalHub.Modules.Books.Application.Abstractions;

namespace PersonalHub.Modules.Books.Application.Commands.DeleteReadingSession;

/// <summary>
/// Kitabın bir günlük okuma kaydını siler. Kayıt kitabın güncel okuma turundaysa kalınan sayfa, kalan en son
/// kayda (hiç kalmadıysa silinen kaydın başladığı sayfaya) geri çekilir.
/// </summary>
internal sealed class DeleteReadingSessionCommandHandler(
    IBookRepository bookRepository,
    IBooksActivityRepository activityRepository,
    IUnitOfWork unitOfWork,
    TimeProvider timeProvider)
{
    public async Task HandleAsync(DeleteReadingSessionCommand command, CancellationToken cancellationToken = default)
    {
        var book = await bookRepository.GetByIdAsync(command.BookId, command.UserId, cancellationToken)
            ?? throw new KeyNotFoundException($"Book not found: {command.BookId}");
        var session = await activityRepository.GetReadingSessionAsync(command.SessionId, command.UserId, book.Id, cancellationToken)
            ?? throw new KeyNotFoundException($"Reading session not found: {command.SessionId}");

        await activityRepository.RemoveReadingSessionAsync(command.SessionId, command.UserId, book.Id, cancellationToken);
        if ((session.ReadingCycleNumber ?? 1) == book.ReadingCycleNumber)
        {
            var readings = await activityRepository.GetReadingSessionsAsync(command.UserId, book.Id, book.ReadingCycleNumber, cancellationToken);
            var latest = readings.LastOrDefault(reading => reading.Id != session.Id);
            book.RollBackProgress(latest?.EndPage ?? session.StartPage ?? 0, timeProvider.GetUtcNow().UtcDateTime);
        }

        await unitOfWork.SaveChangesAsync(cancellationToken);
    }
}
