using PersonalHub.Application.Abstractions;
using PersonalHub.Application.Modules.Books.Abstractions;
using PersonalHub.Application.Modules.Books.Contracts;
using PersonalHub.Application.Modules.Books.Queries.GetBookById;
using PersonalHub.Domain.Books;

namespace PersonalHub.Application.Modules.Books.Commands.CreateBook;

public sealed class CreateBookCommandHandler(
    IBookRepository bookRepository,
    IUnitOfWork unitOfWork,
    GetBookByIdQueryHandler getBookByIdHandler)
{
    public async Task<BookDetailDto> HandleAsync(CreateBookCommand command, CancellationToken cancellationToken = default)
    {
        var request = command.Request;
        var book = new Book
        {
            UserId = command.UserId,
            Title = request.Title.Trim(),
            Author = request.Author.Trim(),
            Isbn = request.Isbn,
            Category = request.Category,
            TotalPages = request.TotalPages,
            Status = request.Status
        };
        bookRepository.Add(book);
        await unitOfWork.SaveChangesAsync(cancellationToken);
        return await getBookByIdHandler.HandleAsync(new GetBookByIdQuery(command.UserId, book.Id), cancellationToken);
    }
}
