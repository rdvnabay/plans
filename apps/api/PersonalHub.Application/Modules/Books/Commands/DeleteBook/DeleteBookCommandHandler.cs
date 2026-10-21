using PersonalHub.Application.Abstractions;
using PersonalHub.Application.Modules.Books.Abstractions;

namespace PersonalHub.Application.Modules.Books.Commands.DeleteBook;

/// <summary>Deletes the book together with its notes in one save.</summary>
public sealed class DeleteBookCommandHandler(IBookRepository bookRepository, IUnitOfWork unitOfWork)
{
    public async Task HandleAsync(DeleteBookCommand command, CancellationToken cancellationToken = default)
    {
        var book = await bookRepository.GetByIdAsync(command.BookId, command.UserId, cancellationToken)
            ?? throw new KeyNotFoundException($"Book not found: {command.BookId}");
        var notes = await bookRepository.GetNotesByBookIdAsync(book.Id, cancellationToken);
        bookRepository.RemoveNotes(notes);
        bookRepository.Remove(book);
        await unitOfWork.SaveChangesAsync(cancellationToken);
    }
}
