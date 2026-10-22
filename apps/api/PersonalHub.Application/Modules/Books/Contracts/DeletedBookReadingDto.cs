namespace PersonalHub.Application.Modules.Books.Contracts;

public record DeletedBookReadingDto(
    Guid Id,
    string BookTitle,
    DateTime CreatedAt,
    int? StartPage,
    int? EndPage,
    int? PagesRead
);
