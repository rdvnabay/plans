namespace PersonalHub.Modules.Books.Application.Abstractions;

internal sealed record BooksActivitySession(
    Guid Id,
    string UserId,
    string SubjectId,
    string SubjectName,
    int DurationMinutes,
    int? StartPage,
    int? EndPage,
    int? ReadingCycleNumber,
    string? Notes,
    Guid? PlanBlockId,
    DateTime CreatedAt);
