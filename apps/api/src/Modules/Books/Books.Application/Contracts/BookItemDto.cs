namespace PersonalHub.Modules.Books.Application.Contracts;

public sealed record BookItemDto(
    Guid Id,
    string Title,
    string Author,
    int TotalPages,
    int CurrentPage,
    double ProgressPercentage,
    int Status,
    int ReadingCycleNumber,
    int? Rating,
    DateTime UpdatedAt);
