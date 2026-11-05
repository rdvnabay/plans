using FluentValidation;
using PersonalHub.BuildingBlocks.Application.Exceptions;
using PersonalHub.Domain.Abstractions;
using PersonalHub.Modules.Books.Application.Abstractions;
using PersonalHub.Modules.Books.Application.Mapping;

namespace PersonalHub.Modules.Books.Application.Commands.UpdateBook;

public sealed class UpdateBookCommandHandler
{
    private readonly IBookAggregateRepository _bookRepository;
    private readonly IBooksUnitOfWork _unitOfWork;
    private readonly TimeProvider _timeProvider;
    private readonly IValidator<UpdateBookCommand> _validator;

    internal UpdateBookCommandHandler(
        IBookAggregateRepository bookRepository,
        IBooksUnitOfWork unitOfWork,
        TimeProvider timeProvider,
        IValidator<UpdateBookCommand> validator)
    {
        _bookRepository = bookRepository;
        _unitOfWork = unitOfWork;
        _timeProvider = timeProvider;
        _validator = validator;
    }

    public async Task<Guid> HandleAsync(UpdateBookCommand command, CancellationToken cancellationToken = default)
    {
        await _validator.ValidateAndThrowAsync(command, cancellationToken);
        var book = await _bookRepository.GetTrackedAsync(command.BookId, command.UserId, cancellationToken)
            ?? throw new UseCaseException(BooksErrors.BookNotFound);
        book.UpdateDetails(command.Title, command.Author, command.TotalPages, command.CurrentPage,
            BookStatusMapping.ToDomain(command.Status), _timeProvider.GetUtcNow().UtcDateTime);
        await _unitOfWork.SaveChangesAsync(cancellationToken);
        return book.Id;
    }
}
