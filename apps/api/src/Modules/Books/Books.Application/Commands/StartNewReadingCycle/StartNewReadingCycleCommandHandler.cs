using PersonalHub.BuildingBlocks.Application;
using PersonalHub.BuildingBlocks.Application.Exceptions;
using PersonalHub.Domain.Abstractions;
using PersonalHub.Domain.Books;
using PersonalHub.Modules.Books.Application.Abstractions;

namespace PersonalHub.Modules.Books.Application.Commands.StartNewReadingCycle;

internal sealed class StartNewReadingCycleCommandHandler(
    IBookAggregateRepository bookRepository,
    IBooksUnitOfWork unitOfWork,
    TimeProvider timeProvider) : ICommandHandler<StartNewReadingCycleCommand, Guid>
{
    public async Task<Guid> HandleAsync(
        StartNewReadingCycleCommand command,
        CancellationToken cancellationToken = default)
    {
        var bookId = new BookId(command.BookId);
        var book = await bookRepository.GetTrackedAsync(
            bookId,
            command.UserId,
            cancellationToken)
            ?? throw new UseCaseException(BooksErrors.BookNotFound);

        if (!book.CanStartNewReadingCycle)
        {
            throw new UseCaseException(BooksErrors.CycleRequiresCompletedBook);
        }

        book.StartNewReadingCycle(timeProvider.GetUtcNow().UtcDateTime);
        await unitOfWork.SaveChangesAsync(cancellationToken);
        return book.Id.Value;
    }
}
