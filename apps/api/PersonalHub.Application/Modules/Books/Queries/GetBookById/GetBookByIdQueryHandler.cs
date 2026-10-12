using PersonalHub.Application.Modules.Activity;
using PersonalHub.Application.DTOs;
using PersonalHub.Application.Interfaces;
using PersonalHub.Application.Modules.Books;
using PersonalHub.Domain.Enums;

namespace PersonalHub.Application.Modules.Books.Queries.GetBookById;

public sealed class GetBookByIdQueryHandler(IBookRepository bookRepository, IStudySessionRepository sessionRepository)
{
    public async Task<BookDetailDto> HandleAsync(GetBookByIdQuery query, CancellationToken cancellationToken = default)
    {
        var book = await bookRepository.GetByIdAsync(query.BookId, query.UserId, cancellationToken)
            ?? throw new KeyNotFoundException($"Book not found: {query.BookId}");
        var sessions = (await sessionRepository.GetAllAsync(query.UserId, cancellationToken))
            .Where(session => session.ModuleType == ModuleType.Library).ToList();
        var notes = await bookRepository.GetNotesByBookIdAsync(book.Id, cancellationToken);
        return BookDetailProjection.Create(book, sessions, notes);
    }
}
