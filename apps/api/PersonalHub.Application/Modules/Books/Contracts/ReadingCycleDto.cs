namespace PersonalHub.Application.Modules.Books.Contracts;

public record ReadingCycleDto(
    int CycleNumber,
    DateTime StartedAt,
    DateTime? CompletedAt,
    int PagesRead,
    int ActiveReadingDays,
    int? DaysToComplete,
    int TotalMinutesRead,
    int SessionCount
);
