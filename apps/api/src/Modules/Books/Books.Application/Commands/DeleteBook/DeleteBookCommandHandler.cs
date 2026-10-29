using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Modules.Books.Application.Abstractions;

namespace PersonalHub.Modules.Books.Application.Commands.DeleteBook;

/// <summary>Deletes the book together with its notes in one save.</summary>
public sealed class DeleteBookCommandHandler
{
    private readonly IBookRepository _bookRepository;
    private readonly IUnitOfWork _unitOfWork;

    internal DeleteBookCommandHandler(IBookRepository bookRepository, IUnitOfWork unitOfWork)
    {
        _bookRepository = bookRepository;
        _unitOfWork = unitOfWork;
    }
    public async Task<Result> HandleAsync(DeleteBookCommand command, CancellationToken cancellationToken = default)
    {
        var book = await _bookRepository.GetByIdAsync(command.BookId, command.UserId, cancellationToken);
        if (book is null)
        {
            return BooksErrors.BookNotFound;
        }

        var notes = await _bookRepository.GetNotesByBookIdAsync(book.Id, cancellationToken);
        _bookRepository.RemoveNotes(notes);
        _bookRepository.Remove(book);
        await _unitOfWork.SaveChangesAsync(cancellationToken);
        return Result.Success();
    }
}
