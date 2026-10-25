using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Domain.Books;
using PersonalHub.Modules.Books.Application.Abstractions;

namespace PersonalHub.Modules.Books.Application.Commands.CreateBook;

internal sealed class CreateBookCommandHandler(
    IBookRepository bookRepository,
    IUnitOfWork unitOfWork)
{
    public async Task<Guid> HandleAsync(CreateBookCommand command, CancellationToken cancellationToken = default)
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
        return book.Id;
    }
}
