using PersonalHub.Application.Abstractions;
using PersonalHub.Application.Modules.Books.Abstractions;
using PersonalHub.Application.Modules.Books.Contracts;
using PersonalHub.Application.Modules.Books.Queries.GetBookById;

namespace PersonalHub.Application.Modules.Books.Commands.UpdateBook;

public sealed class UpdateBookCommandHandler(
    IBookRepository bookRepository,
    IUnitOfWork unitOfWork,
    GetBookByIdQueryHandler getBookByIdHandler)
{
    public async Task<BookDetailDto> HandleAsync(UpdateBookCommand command, CancellationToken cancellationToken = default)
    {
        var book = await bookRepository.GetByIdAsync(command.BookId, command.UserId, cancellationToken)
            ?? throw new KeyNotFoundException($"Book not found: {command.BookId}");
        var request = command.Request;
        book.UpdateDetails(request.Title, request.Author, request.Isbn, request.Category,
            request.TotalPages, request.CurrentPage, request.Status);
        await unitOfWork.SaveChangesAsync(cancellationToken);
        return await getBookByIdHandler.HandleAsync(new GetBookByIdQuery(command.UserId, book.Id), cancellationToken);
    }
}
