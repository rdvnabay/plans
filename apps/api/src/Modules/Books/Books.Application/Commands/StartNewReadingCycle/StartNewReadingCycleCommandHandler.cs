using PersonalHub.BuildingBlocks.Application.Exceptions;
using PersonalHub.Domain.Abstractions;
using PersonalHub.Modules.Books.Application.Abstractions;

namespace PersonalHub.Modules.Books.Application.Commands.StartNewReadingCycle;

public sealed class StartNewReadingCycleCommandHandler
{
    private readonly IBookAggregateRepository _bookRepository;
    private readonly IBooksUnitOfWork _unitOfWork;
    private readonly TimeProvider _timeProvider;

    internal StartNewReadingCycleCommandHandler(
        IBookAggregateRepository bookRepository,
        IBooksUnitOfWork unitOfWork,
        TimeProvider timeProvider)
    {
        _bookRepository = bookRepository;
        _unitOfWork = unitOfWork;
        _timeProvider = timeProvider;
    }

    public async Task<Guid> HandleAsync(StartNewReadingCycleCommand command, CancellationToken cancellationToken = default)
    {
        var book = await _bookRepository.GetTrackedAsync(command.BookId, command.UserId, cancellationToken)
            ?? throw new UseCaseException(BooksErrors.BookNotFound);
        if (!book.CanStartNewReadingCycle)
            throw new UseCaseException(BooksErrors.CycleRequiresCompletedBook);

        book.StartNewReadingCycle(_timeProvider.GetUtcNow().UtcDateTime);
        await _unitOfWork.SaveChangesAsync(cancellationToken);
        return book.Id;
    }
}
