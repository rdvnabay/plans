using PersonalHub.BuildingBlocks.Application;
using PersonalHub.BuildingBlocks.Application.Exceptions;
using PersonalHub.Domain.Books;
using PersonalHub.Modules.Books.Application.Abstractions;
using PersonalHub.Modules.Books.Application.Contracts;
using PersonalHub.Modules.Books.Application.Mapping;

namespace PersonalHub.Modules.Books.Application.Queries.GetBookById;

internal sealed class GetBookByIdQueryHandler(
    IBookRepository bookRepository,
    IBooksActivityRepository activityRepository) : IQueryHandler<GetBookByIdQuery, BookDetailDto>
{
    public async Task<BookDetailDto> HandleAsync(
        GetBookByIdQuery query,
        CancellationToken cancellationToken = default)
    {
        var bookId = new BookId(query.BookId);
        var book = await bookRepository.GetByIdAsync(
            bookId,
            query.UserId,
            cancellationToken);

        if (book is null)
        {
            throw new UseCaseException(BooksErrors.BookNotFound);
        }

        var sessions = await activityRepository.GetLibrarySessionsAsync(
            query.UserId,
            cancellationToken);
        var notes = await bookRepository.GetNotesByBookIdAsync(
            book.Id,
            cancellationToken);
        return BookDetailProjection.Create(
            book,
            sessions,
            notes);
    }
}
