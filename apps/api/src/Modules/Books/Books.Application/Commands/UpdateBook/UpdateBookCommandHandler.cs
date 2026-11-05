using PersonalHub.BuildingBlocks.Application;
using PersonalHub.BuildingBlocks.Application.Exceptions;
using PersonalHub.Modules.Books.Application.Abstractions;
using PersonalHub.Modules.Books.Application.Mapping;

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

    public async Task<Guid> HandleAsync(UpdateBookCommand command, CancellationToken cancellationToken = default)
    {
        var book = await _bookRepository.GetByIdAsync(command.BookId, command.UserId, cancellationToken);
        if (book is null)
        {
            throw new UseCaseException(BooksErrors.BookNotFound);
        }

        book.UpdateDetails(
            command.Title,
            command.Author,
            command.Isbn,
            command.Category,
            command.TotalPages,
            command.CurrentPage,
            BookStatusMapping.ToDomain(command.Status));

        await _unitOfWork.SaveChangesAsync(cancellationToken);

        return book.Id;
    }
}
