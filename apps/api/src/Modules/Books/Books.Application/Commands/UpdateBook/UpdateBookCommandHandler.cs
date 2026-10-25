using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Modules.Books.Application.Abstractions;

namespace PersonalHub.Modules.Books.Application.Commands.UpdateBook;

internal sealed class UpdateBookCommandHandler(
    IBookRepository bookRepository,
    IUnitOfWork unitOfWork)
{
    public async Task<Guid> HandleAsync(UpdateBookCommand command, CancellationToken cancellationToken = default)
    {
        var book = await bookRepository.GetByIdAsync(command.BookId, command.UserId, cancellationToken)
            ?? throw new KeyNotFoundException($"Book not found: {command.BookId}");
        book.UpdateDetails(command.Title, command.Author, command.Isbn, command.Category,
                    command.TotalPages, command.CurrentPage, command.Status);
        await unitOfWork.SaveChangesAsync(cancellationToken);
        return book.Id;
    }
}
