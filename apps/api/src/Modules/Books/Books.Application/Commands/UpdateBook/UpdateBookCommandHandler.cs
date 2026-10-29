using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Modules.Books.Application.Abstractions;

namespace PersonalHub.Modules.Books.Application.Commands.UpdateBook;

public sealed class UpdateBookCommandHandler
{
    private readonly IBookRepository _bookRepository;
    private readonly IUnitOfWork _unitOfWork;

    internal UpdateBookCommandHandler(IBookRepository bookRepository, IUnitOfWork unitOfWork)
    {
        _bookRepository = bookRepository;
        _unitOfWork = unitOfWork;
    }
    public async Task<Result<Guid>> HandleAsync(UpdateBookCommand command, CancellationToken cancellationToken = default)
    {
        var book = await _bookRepository.GetByIdAsync(command.BookId, command.UserId, cancellationToken);
        if (book is null)
        {
            return BooksErrors.BookNotFound;
        }

        book.UpdateDetails(command.Title, command.Author, command.Isbn, command.Category,
                    command.TotalPages, command.CurrentPage, command.Status);
        await _unitOfWork.SaveChangesAsync(cancellationToken);
        return Result.Success(book.Id);
    }
}
