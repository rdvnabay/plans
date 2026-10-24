using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Modules.Books.Application.Abstractions;
using PersonalHub.Modules.Books.Application.Contracts;
using PersonalHub.Modules.Books.Application.Queries.GetBookById;

namespace PersonalHub.Modules.Books.Application.Commands.UpdateBook;

internal sealed class UpdateBookCommandHandler(
    IBookRepository bookRepository,
    IUnitOfWork unitOfWork,
    GetBookByIdQueryHandler getBookByIdHandler)
{
    public async Task<BookDetailDto> HandleAsync(UpdateBookCommand command, CancellationToken cancellationToken = default)
    {
        var book = await bookRepository.GetByIdAsync(command.BookId, command.UserId, cancellationToken)
            ?? throw new KeyNotFoundException($"Book not found: {command.BookId}");
        book.UpdateDetails(command.Title, command.Author, command.Isbn, command.Category,
                    command.TotalPages, command.CurrentPage, command.Status);
        await unitOfWork.SaveChangesAsync(cancellationToken);
        return await getBookByIdHandler.HandleAsync(new GetBookByIdQuery(command.UserId, book.Id), cancellationToken);
    }
}
