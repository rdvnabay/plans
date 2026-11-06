using PersonalHub.BuildingBlocks.Application;
using PersonalHub.BuildingBlocks.Application.Exceptions;
using PersonalHub.Domain.Abstractions;
using PersonalHub.Domain.Books;
using PersonalHub.Modules.Books.Application.Abstractions;

namespace PersonalHub.Modules.Books.Application.Commands.DeleteBook;

/// <summary>Deletes the book; its notes are deleted by the aggregate relationship.</summary>
internal sealed class DeleteBookCommandHandler(
    IBookAggregateRepository bookRepository,
    IBooksUnitOfWork unitOfWork) : ICommandHandler<DeleteBookCommand>
{
    public async Task HandleAsync(
        DeleteBookCommand command,
        CancellationToken cancellationToken = default)
    {
        var bookId = new BookId(command.BookId);
        var book = await bookRepository.GetTrackedAsync(
            bookId,
            command.UserId,
            cancellationToken)
            ?? throw new UseCaseException(BooksErrors.BookNotFound);

        bookRepository.Remove(book);
        await unitOfWork.SaveChangesAsync(cancellationToken);
    }
}
