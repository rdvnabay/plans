namespace PersonalHub.Modules.Books.Application.Contracts;

public record DeletedBookReadingDto(
    Guid Id,
    string BookTitle,
    DateTime CreatedAt,
    int? StartPage,
    int? EndPage,
    int? PagesRead
);
