using PersonalHub.Modules.Books.Application.Abstractions;
using PersonalHub.Modules.Books.Application.Contracts;

namespace PersonalHub.Modules.Books.Application.Mapping;

internal static class DeletedBookReadingProjection
{
    public static DeletedBookReadingDto Create(BooksActivitySession session) => new(
        session.Id,
        session.SubjectName,
        session.CreatedAt,
        session.StartPage,
        session.EndPage,
        session.StartPage.HasValue && session.EndPage.HasValue
            ? Math.Max(0, session.EndPage.Value - session.StartPage.Value)
            : null);
}
