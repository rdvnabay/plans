using PersonalHub.Application.Abstractions;
using PersonalHub.Application.Modules.Books.Abstractions;
using PersonalHub.Domain.Books;

namespace PersonalHub.Application.Modules.Books.Commands.AddBookNote;

public sealed class AddBookNoteCommandHandler(IBookRepository bookRepository, IUnitOfWork unitOfWork)
{
    public async Task HandleAsync(AddBookNoteCommand command, CancellationToken cancellationToken = default)
    {
        var book = await bookRepository.GetByIdAsync(command.BookId, command.UserId, cancellationToken)
            ?? throw new KeyNotFoundException($"Book not found: {command.BookId}");
        if (string.IsNullOrWhiteSpace(command.Content))
            throw new ArgumentException("Note content cannot be empty.", nameof(command));
        if (command.PageNumber.HasValue && command.PageNumber.Value > book.TotalPages)
            throw new ArgumentOutOfRangeException(nameof(command), "Page number cannot exceed the book's total pages.");

        bookRepository.AddNote(new BookNote
        {
            BookId = book.Id,
            Content = command.Content.Trim(),
            PageNumber = command.PageNumber
        });
        await unitOfWork.SaveChangesAsync(cancellationToken);
    }
}
