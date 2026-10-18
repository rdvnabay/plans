using PersonalHub.Application.Abstractions;
using PersonalHub.Application.Modules.Books.Abstractions;
using PersonalHub.Application.Modules.Books.Contracts;
using PersonalHub.Application.Modules.Books.Queries.GetBookById;

namespace PersonalHub.Application.Modules.Books.Commands.StartNewReadingCycle;

public sealed class StartNewReadingCycleCommandHandler(
    IBookRepository bookRepository,
    ITransactionRunner transactionRunner,
    GetBookByIdQueryHandler getBookByIdHandler,
    TimeProvider timeProvider)
{
    public async Task<BookDetailDto> HandleAsync(
        StartNewReadingCycleCommand command,
        CancellationToken cancellationToken = default)
    {
        await transactionRunner.ExecuteAsync(async token =>
        {
            var book = await bookRepository.GetByIdAsync(command.BookId, command.UserId, token)
                ?? throw new KeyNotFoundException($"Book not found: {command.BookId}");

            book.StartNewReadingCycle(timeProvider.GetUtcNow().UtcDateTime);
            await bookRepository.UpdateAsync(book, token);
        }, cancellationToken);

        return await getBookByIdHandler.HandleAsync(
            new GetBookByIdQuery(command.UserId, command.BookId),
            cancellationToken);
    }
}
