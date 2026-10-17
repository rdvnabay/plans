using PersonalHub.Domain.Enums;

namespace PersonalHub.Application.DTOs;

public record CreateBookRequest(
    string Title,
    string Author,
    string? Isbn,
    string? Category,
    int TotalPages,
    BookStatus Status
);

public record UpdateBookRequest(
    string Title,
    string Author,
    string? Isbn,
    string? Category,
    int TotalPages,
    int CurrentPage,
    BookStatus Status
);

public record UpdateBookProgressRequest(
    int NewCurrentPage,
    int DurationMinutes,
    string? Notes,
    DateTimeOffset? SessionDate = null,
    int? StartPage = null,
    int? EndPage = null,
    // Karşılanan günlük plan bloğu; eski istemciler göndermez.
    Guid? PlanBlockId = null
);

public record AddBookNoteRequest(
    string Content,
    int? PageNumber
);

public record BookNoteDto(
    Guid Id,
    Guid BookId,
    string Content,
    int? PageNumber,
    DateTime CreatedAt
);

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

public record BookDetailDto(
    Guid Id,
    string Title,
    string Author,
    string? Isbn,
    string? Category,
    int TotalPages,
    int CurrentPage,
    double ProgressPercentage,
    BookStatus Status,
    int TotalMinutesRead,
    int SessionCount,
    int? Rating,
    string? Summary,
    DateTime? LastReadAt,
    List<BookNoteDto> Notes,
    int CurrentReadingCycle,
    List<ReadingCycleDto> ReadingCycles,
    List<ReadingSessionDto> ReadingSessions
);

public record LibrarySummaryDto(
    int TotalBooks,
    int CurrentlyReading,
    int CompletedBooks,
    int TotalPagesRead,
    int TotalMinutesRead,
    List<BookDetailDto> Books
);
