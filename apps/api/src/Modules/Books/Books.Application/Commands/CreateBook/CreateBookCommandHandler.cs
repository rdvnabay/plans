using FluentValidation;
using PersonalHub.BuildingBlocks.Application;
using PersonalHub.Domain.Books;
using PersonalHub.Modules.Books.Application.Abstractions;

namespace PersonalHub.Modules.Books.Application.Commands.CreateBook;

public sealed class CreateBookCommandHandler
{
    private readonly IBookRepository _bookRepository;
    private readonly IUnitOfWork _unitOfWork;
    private readonly TimeProvider _timeProvider;
    private readonly IValidator<CreateBookCommand> _validator;

    internal CreateBookCommandHandler(
        IBookRepository bookRepository,
        IUnitOfWork unitOfWork,
        TimeProvider timeProvider,
        IValidator<CreateBookCommand> validator)
    {
        _bookRepository = bookRepository;
        _unitOfWork = unitOfWork;
        _timeProvider = timeProvider;
        _validator = validator;
    }

    public async Task<Guid> HandleAsync(CreateBookCommand command, CancellationToken cancellationToken = default)
    {
        await _validator.ValidateAndThrowAsync(command, cancellationToken);

        var book = Book.Create(
            Guid.CreateVersion7(),
            command.UserId,
            command.Title,
            command.Author,
            command.TotalPages,
            BookStatus.Planned,
            _timeProvider.GetUtcNow().UtcDateTime);

        _bookRepository.Add(book);
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        return book.Id;
    }
}
