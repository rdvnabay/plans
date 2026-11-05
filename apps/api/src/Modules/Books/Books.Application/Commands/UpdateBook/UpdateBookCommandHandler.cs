using PersonalHub.BuildingBlocks.Application;
using PersonalHub.BuildingBlocks.Application.Exceptions;
using PersonalHub.Domain.Books.Abstractions;
using PersonalHub.Modules.Books.Application.Mapping;

namespace PersonalHub.Modules.Books.Application.Commands.UpdateBook;

public sealed class UpdateBookCommandHandler
{
    private readonly IBookAggregateRepository _bookRepository;
    private readonly IUnitOfWork _unitOfWork;
    private readonly TimeProvider _timeProvider;

    internal UpdateBookCommandHandler(IBookAggregateRepository bookRepository, IUnitOfWork unitOfWork, TimeProvider timeProvider)
    {
        _bookRepository = bookRepository;
        _unitOfWork = unitOfWork;
        _timeProvider = timeProvider;
    }

    public async Task<Guid> HandleAsync(UpdateBookCommand command, CancellationToken cancellationToken = default)
    {
        var book = await _bookRepository.GetTrackedAsync(command.BookId, command.UserId, cancellationToken)
            ?? throw new UseCaseException(BooksErrors.BookNotFound);
        book.UpdateDetails(command.Title, command.Author, command.TotalPages, command.CurrentPage,
            BookStatusMapping.ToDomain(command.Status), _timeProvider.GetUtcNow().UtcDateTime);
        await _unitOfWork.SaveChangesAsync(cancellationToken);
        return book.Id;
    }
}
