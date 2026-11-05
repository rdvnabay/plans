using PersonalHub.BuildingBlocks.Application;
using PersonalHub.BuildingBlocks.Application.Exceptions;
using PersonalHub.Domain.Abstractions;
using PersonalHub.Domain.Books;
using PersonalHub.Modules.Books.Application.Abstractions;
using PersonalHub.Modules.Books.Application.Contracts;

namespace PersonalHub.Modules.Books.Application.Commands.AddBookNote;

internal sealed class AddBookNoteCommandHandler(
    IBookAggregateRepository bookRepository,
    IBooksUnitOfWork unitOfWork,
    TimeProvider timeProvider) : ICommandHandler<AddBookNoteCommand, BookNoteDto>
{
    public async Task<BookNoteDto> HandleAsync(
        AddBookNoteCommand command,
        CancellationToken cancellationToken = default)
    {
        var book = await bookRepository.GetTrackedAsync(command.BookId, command.UserId, cancellationToken)
            ?? throw new UseCaseException(BooksErrors.BookNotFound);

        if (string.IsNullOrWhiteSpace(command.Content))
        {
            throw new UseCaseException(BooksErrors.NoteContentRequired);
        }

        if (command.PageNumber.HasValue && command.PageNumber.Value > book.TotalPages)
        {
            throw new UseCaseException(BooksErrors.NotePageOutOfRange.WithParams(
                ("page", command.PageNumber.Value),
                ("totalPages", book.TotalPages)));
        }

        var note = BookNote.Create(
            Guid.CreateVersion7(),
            book.Id,
            command.Content,
            command.PageNumber,
            timeProvider.GetUtcNow().UtcDateTime);

        bookRepository.AddNote(book, note);
        await unitOfWork.SaveChangesAsync(cancellationToken);
        return new BookNoteDto(note.Id, note.BookId, note.Content, note.PageNumber, note.CreatedAt);
    }
}
