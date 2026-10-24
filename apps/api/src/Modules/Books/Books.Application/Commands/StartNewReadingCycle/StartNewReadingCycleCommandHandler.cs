using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Modules.Books.Application.Abstractions;
using PersonalHub.Modules.Books.Application.Contracts;
using PersonalHub.Modules.Books.Application.Queries.GetBookById;

namespace PersonalHub.Modules.Books.Application.Commands.StartNewReadingCycle;

internal sealed class StartNewReadingCycleCommandHandler(
    IBookRepository bookRepository,
    IUnitOfWork unitOfWork,
    GetBookByIdQueryHandler getBookByIdHandler,
    TimeProvider timeProvider)
{
    public async Task<BookDetailDto> HandleAsync(
        StartNewReadingCycleCommand command,
        CancellationToken cancellationToken = default)
    {
        var book = await bookRepository.GetByIdAsync(command.BookId, command.UserId, cancellationToken)
            ?? throw new KeyNotFoundException($"Book not found: {command.BookId}");

        book.StartNewReadingCycle(timeProvider.GetUtcNow().UtcDateTime);
        await unitOfWork.SaveChangesAsync(cancellationToken);

        return await getBookByIdHandler.HandleAsync(
            new GetBookByIdQuery(command.UserId, command.BookId),
            cancellationToken);
    }
}
