using PersonalHub.BuildingBlocks.Application;
using PersonalHub.BuildingBlocks.Application.Exceptions;
using PersonalHub.Domain.Books.Abstractions;

namespace PersonalHub.Modules.Books.Application.Commands.DeleteBook;

/// <summary>Deletes the book and its loaded notes in one unit of work.</summary>
public sealed class DeleteBookCommandHandler
{
    private readonly IBookAggregateRepository _bookRepository;
    private readonly IUnitOfWork _unitOfWork;

    internal DeleteBookCommandHandler(IBookAggregateRepository bookRepository, IUnitOfWork unitOfWork)
    {
        _bookRepository = bookRepository;
        _unitOfWork = unitOfWork;
    }

    public async Task HandleAsync(DeleteBookCommand command, CancellationToken cancellationToken = default)
    {
        var book = await _bookRepository.GetTrackedWithNotesAsync(command.BookId, command.UserId, cancellationToken)
            ?? throw new UseCaseException(BooksErrors.BookNotFound);
        _bookRepository.Remove(book);
        await _unitOfWork.SaveChangesAsync(cancellationToken);
    }
}
