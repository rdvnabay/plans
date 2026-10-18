using PersonalHub.Application.Modules.Books.Abstractions;

namespace PersonalHub.Application.Modules.Books.Commands.DeleteBook;

public sealed class DeleteBookCommandHandler(IBookRepository bookRepository)
{
    public async Task HandleAsync(DeleteBookCommand command, CancellationToken cancellationToken = default)
    {
        var book = await bookRepository.GetByIdAsync(command.BookId, command.UserId, cancellationToken)
            ?? throw new KeyNotFoundException($"Book not found: {command.BookId}");
        await bookRepository.DeleteAsync(book.Id, command.UserId, cancellationToken);
    }
}
