using FluentValidation;
using PersonalHub.BuildingBlocks.Application;
using PersonalHub.BuildingBlocks.Application.Exceptions;
using PersonalHub.Domain.Books;
using PersonalHub.Modules.Books.Application.Abstractions;
using PersonalHub.Modules.Books.Application.Contracts;

namespace PersonalHub.Modules.Books.Application.Commands.AddBookNote;

public sealed class AddBookNoteCommandHandler
{
    private readonly IBookRepository _bookRepository;
    private readonly IUnitOfWork _unitOfWork;
    private readonly TimeProvider _timeProvider;
    private readonly IValidator<AddBookNoteCommand> _validator;

    internal AddBookNoteCommandHandler(
        IBookRepository bookRepository,
        IUnitOfWork unitOfWork,
        TimeProvider timeProvider,
        IValidator<AddBookNoteCommand> validator)
    {
        _bookRepository = bookRepository;
        _unitOfWork = unitOfWork;
        _timeProvider = timeProvider;
        _validator = validator;
    }
    public async Task<BookNoteDto> HandleAsync(AddBookNoteCommand command, CancellationToken cancellationToken = default)
    {
        await _validator.ValidateAndThrowAsync(command, cancellationToken);

        var book = await _bookRepository.GetByIdAsync(command.BookId, command.UserId, cancellationToken);
        if (book is null)
        {
            throw new UseCaseException(BooksErrors.BookNotFound);
        }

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
            _timeProvider.GetUtcNow().UtcDateTime);
        _bookRepository.AddNote(note);
        await _unitOfWork.SaveChangesAsync(cancellationToken);
        return new BookNoteDto(note.Id, note.BookId, note.Content, note.PageNumber, note.CreatedAt);
    }
}
