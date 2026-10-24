using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Domain.Books;
using PersonalHub.Modules.Books.Application.Abstractions;
using PersonalHub.Modules.Books.Application.Contracts;
using PersonalHub.Modules.Books.Application.Queries.GetBookById;

namespace PersonalHub.Modules.Books.Application.Commands.CreateBook;

internal sealed class CreateBookCommandHandler(
    IBookRepository bookRepository,
    IUnitOfWork unitOfWork,
    GetBookByIdQueryHandler getBookByIdHandler)
{
    public async Task<BookDetailDto> HandleAsync(CreateBookCommand command, CancellationToken cancellationToken = default)
    {
        var book = new Book
        {
            UserId = command.UserId,
            Title = command.Title.Trim(),
            Author = command.Author.Trim(),
            Isbn = command.Isbn,
            Category = command.Category,
            TotalPages = command.TotalPages,
            Status = command.Status
        };
        bookRepository.Add(book);
        await unitOfWork.SaveChangesAsync(cancellationToken);
        return await getBookByIdHandler.HandleAsync(new GetBookByIdQuery(command.UserId, book.Id), cancellationToken);
    }
}
