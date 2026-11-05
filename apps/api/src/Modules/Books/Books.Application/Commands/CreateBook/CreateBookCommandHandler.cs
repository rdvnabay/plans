using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Domain.Books;
using PersonalHub.Modules.Books.Application.Abstractions;
using PersonalHub.Modules.Books.Application.Mapping;

namespace PersonalHub.Modules.Books.Application.Commands.CreateBook;

public sealed class CreateBookCommandHandler
{
    private readonly IBookRepository _bookRepository;
    private readonly IUnitOfWork _unitOfWork;

    internal CreateBookCommandHandler(IBookRepository bookRepository, IUnitOfWork unitOfWork)
    {
        _bookRepository = bookRepository;
        _unitOfWork = unitOfWork;
    }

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
            Status = BookStatusMapping.ToDomain(command.Status)
        };

        _bookRepository.Add(book);
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        return book.Id;
    }
}
