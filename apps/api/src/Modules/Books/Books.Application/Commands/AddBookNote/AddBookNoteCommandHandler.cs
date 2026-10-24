using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Domain.Books;
using PersonalHub.Modules.Books.Application.Abstractions;
using PersonalHub.Modules.Books.Application.Contracts;

namespace PersonalHub.Modules.Books.Application.Commands.AddBookNote;

internal sealed class AddBookNoteCommandHandler(IBookRepository bookRepository, IUnitOfWork unitOfWork)
{
    public async Task<BookNoteDto> HandleAsync(AddBookNoteCommand command, CancellationToken cancellationToken = default)
    {
        var book = await bookRepository.GetByIdAsync(command.BookId, command.UserId, cancellationToken)
            ?? throw new KeyNotFoundException($"Book not found: {command.BookId}");
        if (string.IsNullOrWhiteSpace(command.Content))
            throw new ArgumentException("Note content cannot be empty.", nameof(command));
        if (command.PageNumber.HasValue && command.PageNumber.Value > book.TotalPages)
            throw new ArgumentOutOfRangeException(nameof(command), "Page number cannot exceed the book's total pages.");

        var note = new BookNote
        {
            BookId = book.Id,
            Content = command.Content.Trim(),
            PageNumber = command.PageNumber
        };
        bookRepository.AddNote(note);
        await unitOfWork.SaveChangesAsync(cancellationToken);
        return new BookNoteDto(note.Id, note.BookId, note.Content, note.PageNumber, note.CreatedAt);
    }
}
