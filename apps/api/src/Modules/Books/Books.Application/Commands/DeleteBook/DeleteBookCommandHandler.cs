using PersonalHub.BuildingBlocks.Application;
using PersonalHub.BuildingBlocks.Application.Exceptions;
using PersonalHub.Domain.Abstractions;
using PersonalHub.Modules.Books.Application.Abstractions;

namespace PersonalHub.Modules.Books.Application.Commands.DeleteBook;

/// <summary>Deletes the book and its loaded notes in one unit of work.</summary>
internal sealed class DeleteBookCommandHandler(
    IBookAggregateRepository bookRepository,
    IBooksUnitOfWork unitOfWork) : ICommandHandler<DeleteBookCommand>
{
    public async Task HandleAsync(
        DeleteBookCommand command,
        CancellationToken cancellationToken = default)
    {
        var book = await bookRepository.GetTrackedWithNotesAsync(command.BookId, command.UserId, cancellationToken)
            ?? throw new UseCaseException(BooksErrors.BookNotFound);

        bookRepository.Remove(book);
        await unitOfWork.SaveChangesAsync(cancellationToken);
    }
}
