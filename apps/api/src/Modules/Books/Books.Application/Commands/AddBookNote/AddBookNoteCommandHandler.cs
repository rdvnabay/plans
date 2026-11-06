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
        var bookId = new BookId(command.BookId);
        var book = await bookRepository.GetTrackedAsync(
            bookId,
            command.UserId,
            cancellationToken)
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
            BookNoteId.New(),
            book.Id,
            command.Content,
            command.PageNumber,
            timeProvider.GetUtcNow().UtcDateTime);

        book.AddNote(note);
        await unitOfWork.SaveChangesAsync(cancellationToken);
        return new BookNoteDto(
            note.Id.Value,
            note.BookId.Value,
            note.Content,
            note.PageNumber,
            note.CreatedAt);
    }
}
