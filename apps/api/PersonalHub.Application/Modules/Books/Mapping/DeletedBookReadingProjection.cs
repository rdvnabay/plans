using PersonalHub.Application.Modules.Books.Contracts;
using PersonalHub.Domain.StudySessions;

namespace PersonalHub.Application.Modules.Books.Mapping;

internal static class DeletedBookReadingProjection
{
    public static DeletedBookReadingDto Create(StudySession session) => new(
        session.Id,
        session.SubjectName,
        session.CreatedAt,
        session.StartPage,
        session.EndPage,
        session.StartPage.HasValue && session.EndPage.HasValue
            ? Math.Max(0, session.EndPage.Value - session.StartPage.Value)
            : null);
}
