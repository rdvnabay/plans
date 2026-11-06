using PersonalHub.BuildingBlocks.Application;
using PersonalHub.BuildingBlocks.Application.Exceptions;
using PersonalHub.Domain.Abstractions;
using PersonalHub.Domain.Books;
using PersonalHub.Modules.Books.Application.Abstractions;
using PersonalHub.Modules.Books.Application.Mapping;

namespace PersonalHub.Modules.Books.Application.Commands.UpdateBook;

internal sealed class UpdateBookCommandHandler(
    IBookAggregateRepository bookRepository,
    IBooksUnitOfWork unitOfWork,
    TimeProvider timeProvider) : ICommandHandler<UpdateBookCommand, Guid>
{
    public async Task<Guid> HandleAsync(
        UpdateBookCommand command,
        CancellationToken cancellationToken = default)
    {
        var bookId = new BookId(command.BookId);
        var book = await bookRepository.GetTrackedAsync(
            bookId,
            command.UserId,
            cancellationToken)
            ?? throw new UseCaseException(BooksErrors.BookNotFound);

        book.UpdateDetails(
            command.Title,
            command.Author,
            command.TotalPages,
            command.CurrentPage,
            BookStatusMapping.ToDomain(command.Status),
            timeProvider.GetUtcNow().UtcDateTime);

        await unitOfWork.SaveChangesAsync(cancellationToken);
        return book.Id.Value;
    }
}
