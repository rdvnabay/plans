using PersonalHub.BuildingBlocks.Application.Exceptions;
using PersonalHub.Modules.Books.Application.Abstractions;
using PersonalHub.Modules.Books.Application.Contracts;
using PersonalHub.Modules.Books.Application.Mapping;

namespace PersonalHub.Modules.Books.Application.Queries.GetBookById;

public sealed class GetBookByIdQueryHandler
{
    private readonly IBookRepository _bookRepository;
    private readonly IBooksActivityRepository _activityRepository;

    internal GetBookByIdQueryHandler(IBookRepository bookRepository, IBooksActivityRepository activityRepository)
    {
        _bookRepository = bookRepository;
        _activityRepository = activityRepository;
    }
    public async Task<BookDetailDto> HandleAsync(GetBookByIdQuery query, CancellationToken cancellationToken = default)
    {
        var book = await _bookRepository.GetByIdAsync(query.BookId, query.UserId, cancellationToken);
        if (book is null)
        {
            throw new UseCaseException(BooksErrors.BookNotFound);
        }

        var sessions = await _activityRepository.GetLibrarySessionsAsync(query.UserId, cancellationToken);
        var notes = await _bookRepository.GetNotesByBookIdAsync(book.Id, cancellationToken);
        return BookDetailProjection.Create(book, sessions, notes);
    }
}
