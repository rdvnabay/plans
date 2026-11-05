using FluentValidation;
using PersonalHub.BuildingBlocks.Application;
using PersonalHub.BuildingBlocks.Application.Exceptions;
using PersonalHub.Domain.Books;
using PersonalHub.Domain.Books.Abstractions;
using PersonalHub.Modules.Books.Application.Abstractions;
using PersonalHub.Modules.Books.Application.Time;

namespace PersonalHub.Modules.Books.Application.Commands.RecordReadingSession;

public sealed class RecordReadingSessionCommandHandler
{
    private readonly IBookAggregateRepository _bookRepository;
    private readonly IBooksActivityRepository _activityRepository;
    private readonly IUnitOfWork _unitOfWork;
    private readonly TimeProvider _timeProvider;
    private readonly IValidator<RecordReadingSessionCommand> _validator;

    internal RecordReadingSessionCommandHandler(IBookAggregateRepository bookRepository, IBooksActivityRepository activityRepository, IUnitOfWork unitOfWork, TimeProvider timeProvider, IValidator<RecordReadingSessionCommand> validator)
    {
        _bookRepository = bookRepository;
        _activityRepository = activityRepository;
        _unitOfWork = unitOfWork;
        _timeProvider = timeProvider;
        _validator = validator;
    }
    public async Task<Guid> HandleAsync(RecordReadingSessionCommand command, CancellationToken cancellationToken = default)
    {
        await _validator.ValidateAndThrowAsync(command, cancellationToken);
        var book = await _bookRepository.GetTrackedAsync(command.BookId, command.UserId, cancellationToken);
        if (book is null)
        {
            throw new UseCaseException(BooksErrors.BookNotFound);
        }

        var readingSessions = (await _activityRepository.GetReadingSessionsAsync(command.UserId, book.Id, book.ReadingCycleNumber, cancellationToken)).ToList();
        var now = _timeProvider.GetUtcNow().UtcDateTime;
        await RecordDailyReadingAsync(command, book, readingSessions, now, cancellationToken);

        var latestPage = readingSessions
            .OrderBy(session => session.CreatedAt)
            .LastOrDefault()?.EndPage ?? 0;
        book.RecordProgress(latestPage, now);

        if (!string.IsNullOrWhiteSpace(command.Notes))
        {
            _bookRepository.AddNote(book, BookNote.Create(
                Guid.CreateVersion7(),
                book.Id,
                command.Notes,
                book.CurrentPage,
                now));
        }

        await _unitOfWork.SaveChangesAsync(cancellationToken);
        return book.Id;
    }

    private async Task RecordDailyReadingAsync(
        RecordReadingSessionCommand command,
        Book book,
        List<BooksActivitySession> readingSessions,
        DateTime now,
        CancellationToken cancellationToken)
    {
        var startPage = command.StartPage ?? book.CurrentPage;
        var endPage = command.EndPage ?? command.NewCurrentPage;
        var sessionDate = command.SessionDate?.UtcDateTime ?? now;
        var timeZoneId = await _activityRepository.GetTimeZoneIdAsync(command.UserId, cancellationToken);
        var sessionDay = BooksTime.LocalDate(sessionDate, timeZoneId);
        var dailyRecord = readingSessions.FirstOrDefault(session => BooksTime.LocalDate(session.CreatedAt, timeZoneId) == sessionDay);
        if (dailyRecord is null)
        {
            dailyRecord = new BooksActivitySession(
                Guid.NewGuid(), command.UserId, book.Id.ToString(), book.Title, 0,
                startPage, endPage, book.ReadingCycleNumber, command.Notes, command.PlanBlockId, sessionDate);
            _activityRepository.AddReadingSession(dailyRecord);
            readingSessions.Add(dailyRecord);
            return;
        }

        var cumulativeStartPage = dailyRecord.StartPage ?? startPage;
        var updatedRecord = dailyRecord with
        {
            StartPage = cumulativeStartPage,
            EndPage = endPage,
            Notes = string.IsNullOrWhiteSpace(command.Notes) ? null : command.Notes.Trim(),
            PlanBlockId = dailyRecord.PlanBlockId ?? command.PlanBlockId
        };
        var index = readingSessions.FindIndex(session => session.Id == dailyRecord.Id);
        readingSessions[index] = updatedRecord;
        await _activityRepository.UpdateReadingSessionAsync(
            updatedRecord, cumulativeStartPage, endPage, command.Notes, now, command.PlanBlockId, cancellationToken);
    }
}
