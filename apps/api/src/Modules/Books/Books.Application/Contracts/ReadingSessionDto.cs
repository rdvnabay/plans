namespace PersonalHub.Modules.Books.Application.Contracts;

public record ReadingSessionDto(
    Guid Id,
    DateTime CreatedAt,
    int DurationMinutes,
    int? StartPage,
    int? EndPage,
    int? PagesRead,
    int ReadingCycleNumber,
    string? Notes
);
