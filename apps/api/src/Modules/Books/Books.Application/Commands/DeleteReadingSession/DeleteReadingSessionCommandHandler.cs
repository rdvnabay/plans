using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Domain.Books;
using PersonalHub.Modules.Books.Application.Abstractions;

namespace PersonalHub.Modules.Books.Application.Commands.DeleteReadingSession;

/// <summary>
/// Kitabın bir günlük okuma kaydını siler. Kayıt kitabın güncel okuma turundaysa kalınan sayfa, kalan en son
/// kayda (hiç kalmadıysa silinen kaydın başladığı sayfaya) geri çekilir.
/// </summary>
public sealed class DeleteReadingSessionCommandHandler
{
    private readonly IBookRepository _bookRepository;
    private readonly IBooksActivityRepository _activityRepository;
    private readonly IUnitOfWork _unitOfWork;
    private readonly TimeProvider _timeProvider;

    internal DeleteReadingSessionCommandHandler(IBookRepository bookRepository, IBooksActivityRepository activityRepository, IUnitOfWork unitOfWork, TimeProvider timeProvider)
    {
        _bookRepository = bookRepository;
        _activityRepository = activityRepository;
        _unitOfWork = unitOfWork;
        _timeProvider = timeProvider;
    }
    public async Task<Result> HandleAsync(DeleteReadingSessionCommand command, CancellationToken cancellationToken = default)
    {
        var book = await _bookRepository.GetByIdAsync(command.BookId, command.UserId, cancellationToken);
        if (book is null)
        {
            return BooksErrors.BookNotFound;
        }

        var session = await _activityRepository.GetReadingSessionAsync(command.SessionId, command.UserId, book.Id, cancellationToken);
        if (session is null)
        {
            return BooksErrors.ReadingSessionNotFound;
        }

        await _activityRepository.RemoveReadingSessionAsync(command.SessionId, command.UserId, book.Id, cancellationToken);
        if ((session.ReadingCycleNumber ?? 1) == book.ReadingCycleNumber)
        {
            var readings = await _activityRepository.GetReadingSessionsAsync(command.UserId, book.Id, book.ReadingCycleNumber, cancellationToken);
            var latest = readings.LastOrDefault(reading => reading.Id != session.Id);
            book.RollBackProgress(latest?.EndPage ?? session.StartPage ?? 0, _timeProvider.GetUtcNow().UtcDateTime);
        }

        await _unitOfWork.SaveChangesAsync(cancellationToken);
        return Result.Success();
    }
}
