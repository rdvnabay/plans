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
    DateTimeOffset? SessionDate = null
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
    List<BookNoteDto> Notes
);

public record LibrarySummaryDto(
    int TotalBooks,
    int CurrentlyReading,
    int CompletedBooks,
    int TotalPagesRead,
    int TotalMinutesRead,
    List<BookDetailDto> Books
);
