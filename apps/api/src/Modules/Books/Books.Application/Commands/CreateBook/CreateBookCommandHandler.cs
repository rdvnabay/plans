using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Domain.Books;
using PersonalHub.Modules.Books.Application.Abstractions;
using PersonalHub.Modules.Books.Application.Mapping;

namespace PersonalHub.Modules.Books.Application.Commands.CreateBook;

public sealed class CreateBookCommandHandler
{
    private readonly IBookRepository _bookRepository;
    private readonly IUnitOfWork _unitOfWork;
    private readonly TimeProvider _timeProvider;

    internal CreateBookCommandHandler(IBookRepository bookRepository, IUnitOfWork unitOfWork, TimeProvider timeProvider)
    {
        _bookRepository = bookRepository;
        _unitOfWork = unitOfWork;
        _timeProvider = timeProvider;
    }

    public async Task<Guid> HandleAsync(CreateBookCommand command, CancellationToken cancellationToken = default)
    {
        var book = Book.Create(
            Guid.CreateVersion7(),
            command.UserId,
            command.Title,
            command.Author,
            command.Isbn,
            command.Category,
            command.TotalPages,
            BookStatusMapping.ToDomain(command.Status),
            _timeProvider.GetUtcNow().UtcDateTime);

        _bookRepository.Add(book);
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        return book.Id;
    }
}
