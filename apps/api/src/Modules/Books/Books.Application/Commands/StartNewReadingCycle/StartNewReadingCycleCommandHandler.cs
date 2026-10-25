using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Modules.Books.Application.Abstractions;

namespace PersonalHub.Modules.Books.Application.Commands.StartNewReadingCycle;

internal sealed class StartNewReadingCycleCommandHandler(
    IBookRepository bookRepository,
    IUnitOfWork unitOfWork,
    TimeProvider timeProvider)
{
    public async Task<Guid> HandleAsync(
        StartNewReadingCycleCommand command,
        CancellationToken cancellationToken = default)
    {
        var book = await bookRepository.GetByIdAsync(command.BookId, command.UserId, cancellationToken)
            ?? throw new KeyNotFoundException($"Book not found: {command.BookId}");

        book.StartNewReadingCycle(timeProvider.GetUtcNow().UtcDateTime);
        await unitOfWork.SaveChangesAsync(cancellationToken);

        return book.Id;
    }
}
