using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Domain.Books;
using PersonalHub.Modules.Books.Application.Abstractions;
using PersonalHub.Modules.Books.Application.Contracts;

namespace PersonalHub.Modules.Books.Application.Commands.AddBookNote;

public sealed class AddBookNoteCommandHandler
{
    private readonly IBookRepository _bookRepository;
    private readonly IUnitOfWork _unitOfWork;

    internal AddBookNoteCommandHandler(IBookRepository bookRepository, IUnitOfWork unitOfWork)
    {
        _bookRepository = bookRepository;
        _unitOfWork = unitOfWork;
    }
    public async Task<BookNoteDto> HandleAsync(AddBookNoteCommand command, CancellationToken cancellationToken = default)
    {
        var book = await _bookRepository.GetByIdAsync(command.BookId, command.UserId, cancellationToken)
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
        _bookRepository.AddNote(note);
        await _unitOfWork.SaveChangesAsync(cancellationToken);
        return new BookNoteDto(note.Id, note.BookId, note.Content, note.PageNumber, note.CreatedAt);
    }
}
