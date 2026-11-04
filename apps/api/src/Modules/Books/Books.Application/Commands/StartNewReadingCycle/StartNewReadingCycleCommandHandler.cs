using PersonalHub.BuildingBlocks.Application;
using PersonalHub.BuildingBlocks.Application.Exceptions;
using PersonalHub.Modules.Books.Application.Abstractions;

namespace PersonalHub.Modules.Books.Application.Commands.StartNewReadingCycle;

public sealed class StartNewReadingCycleCommandHandler
{
    private readonly IBookRepository _bookRepository;
    private readonly IUnitOfWork _unitOfWork;
    private readonly TimeProvider _timeProvider;

    internal StartNewReadingCycleCommandHandler(IBookRepository bookRepository, IUnitOfWork unitOfWork, TimeProvider timeProvider)
    {
        _bookRepository = bookRepository;
        _unitOfWork = unitOfWork;
        _timeProvider = timeProvider;
    }
    public async Task<Guid> HandleAsync(
        StartNewReadingCycleCommand command,
        CancellationToken cancellationToken = default)
    {
        var book = await _bookRepository.GetByIdAsync(command.BookId, command.UserId, cancellationToken);
        if (book is null)
        {
            throw new UseCaseException(BooksErrors.BookNotFound);
        }

        if (!book.CanStartNewReadingCycle)
        {
            throw new UseCaseException(BooksErrors.CycleRequiresCompletedBook);
        }

        book.StartNewReadingCycle(_timeProvider.GetUtcNow().UtcDateTime);
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        return book.Id;
    }
}
