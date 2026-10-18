using PersonalHub.Application.Modules.Activity.Abstractions;
using PersonalHub.Application.Modules.Books.Abstractions;
using PersonalHub.Application.Modules.Books.Contracts;
using PersonalHub.Application.Modules.Books.Mapping;
using PersonalHub.Domain.SharedKernel;

namespace PersonalHub.Application.Modules.Books.Queries.GetBookById;

public sealed class GetBookByIdQueryHandler(IBookRepository bookRepository, IStudySessionRepository sessionRepository)
{
    public async Task<BookDetailDto> HandleAsync(GetBookByIdQuery query, CancellationToken cancellationToken = default)
    {
        var book = await bookRepository.GetByIdAsync(query.BookId, query.UserId, cancellationToken)
            ?? throw new KeyNotFoundException($"Book not found: {query.BookId}");
        var sessions = (await sessionRepository.GetByModuleAsync(query.UserId, ModuleType.Library, cancellationToken)).ToList();
        var notes = await bookRepository.GetNotesByBookIdAsync(book.Id, cancellationToken);
        return BookDetailProjection.Create(book, sessions, notes);
    }
}
