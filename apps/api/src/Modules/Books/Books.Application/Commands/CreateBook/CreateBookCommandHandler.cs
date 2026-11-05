using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Domain.Abstractions;
using PersonalHub.Domain.Books;
using PersonalHub.Modules.Books.Application.Abstractions;

namespace PersonalHub.Modules.Books.Application.Commands.CreateBook;

internal sealed class CreateBookCommandHandler(
    IBookAggregateRepository bookRepository,
    IBooksUnitOfWork unitOfWork,
    TimeProvider timeProvider) : ICommandHandler<CreateBookCommand, Guid>
{
    public async Task<Guid> HandleAsync(
        CreateBookCommand command,
        CancellationToken cancellationToken = default)
    {
        var book = Book.Create(
            Guid.CreateVersion7(),
            command.UserId,
            command.Title,
            command.Author,
            command.TotalPages,
            BookStatus.Planned,
            timeProvider.GetUtcNow().UtcDateTime);

        bookRepository.Add(book);
        await unitOfWork.SaveChangesAsync(cancellationToken);
        return book.Id;
    }
}
